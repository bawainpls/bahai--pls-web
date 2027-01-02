import { NextResponse } from 'next/server';
import { adminClient, currentUser } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';
import { ID_RE, VAR_MAX, ordersLevel, mapCatalog, hasV13, ITEM_COLS, ITEM_COLS13, VAR_COLS } from '../../../lib/catalog';

export const dynamic = 'force-dynamic';
const fail = (m, s = 400, e = null) => NextResponse.json(e && e.message ? { error: m, detail: String(e.message).slice(0, 240) } : { error: m }, { status: s });

export async function GET() {
  const { user, profile } = await currentUser();
  if (!user) return fail('Belum login', 401);
  if ((await ordersLevel(profile)) < 1) return fail('Tidak punya izin', 403);
  const a = adminClient();
  const v13 = await hasV13(a);
  const [f0, i, r, vr] = await Promise.all([
    a.from('catalog_folders').select('id,name,parent_id').order('pos', { ascending: true }).order('created_at', { ascending: true }),
    a.from('catalog_items').select((v13 ? ITEM_COLS13 : ITEM_COLS) + ',link').order('created_at', { ascending: true }).order('id', { ascending: true }).limit(3000),
    a.from('catalog_requests').select('id,name,wa,address,note,items,total,status,order_id,created_at').order('created_at', { ascending: false }).limit(300),
    v13 ? a.from('catalog_variants').select(VAR_COLS).order('pos', { ascending: true }).limit(30000) : Promise.resolve({ data: [] }),
  ]);
  let f = f0, warn = v13 ? '' : 'sql13';
  if (f0.error) {
    /* SQL 12 belum dijalankan: kolom parent_id belum ada. Tetap tampilkan kategori dan produk yang sudah ada. */
    f = await a.from('catalog_folders').select('id,name').order('pos', { ascending: true }).order('created_at', { ascending: true });
    if (!warn) warn = 'sql12';
  }
  if (vr.error) return fail('Katalog belum bisa dimuat', 500, vr.error);
  if (f.error || i.error) return fail('Katalog belum bisa dimuat', 500, f.error || i.error);
  const requests = (r.data || []).map(x => ({ id: x.id, created: x.created_at, name: x.name, wa: x.wa, address: x.address, note: x.note, items: x.items, total: Number(x.total), status: x.status, orderId: x.order_id || '' }));
  return NextResponse.json({ catalog: mapCatalog(f.data, i.data, true, vr.data), requests, warn });
}

export async function POST(req) {
  const { user, profile } = await currentUser();
  if (!user) return fail('Belum login', 401);
  if ((await ordersLevel(profile)) < 2) return fail('Peranmu tidak punya izin mengubah katalog.', 403);
  if (!hit('kadm:' + user.id, 300, 60 * 1000)) return fail('Terlalu banyak permintaan. Coba lagi sebentar.', 429);
  if (Number(req.headers.get('content-length') || 0) > 400_000) return fail('Data terlalu besar.', 413);
  let b; try { b = await req.json(); } catch (e) { return fail('Permintaan tidak valid.'); }
  const a = adminClient(), act = String(b.a || '');
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

  if (act === 'folder-save') {
    const f = b.folder || {};
    if (!ID_RE.test(String(f.id || ''))) return fail('Id kategori tidak valid.');
    const name = str(f.name, 40);
    if (!name) return fail('Nama kategori tidak boleh kosong.');
    let parent = f.parent ? String(f.parent) : null;
    if (parent) {
      if (!ID_RE.test(parent) || parent === f.id) return fail('Induk kategori tidak valid.');
      const all = await a.from('catalog_folders').select('id,parent_id');
      if (all.error) return fail('Kategori belum tersimpan.', 500, all.error);
      const par = new Map((all.data || []).map(x => [x.id, x.parent_id || '']));
      if (!par.has(parent)) return fail('Induk kategori tidak ditemukan.');
      let depth = 0, cur = parent;
      while (cur) {
        if (cur === f.id) return fail('Kategori tidak boleh dipindah ke dalam sub-kategorinya sendiri.');
        depth += 1; cur = par.get(cur) || '';
        if (depth > 8) return fail('Susunan kategori tidak valid.');
      }
      const kids = id => [...par.entries()].filter(e => e[1] === id).map(e => e[0]);
      const height = (id, n = 0) => (n > 6 ? 99 : 1 + Math.max(0, ...kids(id).map(k => height(k, n + 1))));
      if (depth + 1 + height(f.id) - 1 > 3) return fail('Kategori maksimal 3 tingkat.');
    }
    const { error } = await a.from('catalog_folders').upsert({ id: f.id, name, parent_id: parent, pos: Math.max(0, Math.min(9999, parseInt(b.pos, 10) || 0)) }, { onConflict: 'id' });
    if (error) return fail('Kategori belum tersimpan.', 500, error);
    return NextResponse.json({ ok: true });
  }
  if (act === 'req-status') {
    if (!ID_RE.test(String(b.id || ''))) return fail('Id tidak valid.');
    const st = String(b.status || '');
    if (!['baru', 'diproses', 'ditolak'].includes(st)) return fail('Status tidak valid.');
    const oid = str(b.orderId, 40);
    if (oid && !/^[A-Za-z0-9_-]{1,40}$/.test(oid)) return fail('Id order tidak valid.');
    const { error } = await a.from('catalog_requests').update({ status: st, order_id: st === 'diproses' ? oid : '' }).eq('id', b.id);
    if (error) return fail('Status belum tersimpan.', 500, error);
    return NextResponse.json({ ok: true });
  }
  if (act === 'folder-del') {
    if (!ID_RE.test(String(b.id || ''))) return fail('Id tidak valid.');
    const kid = await a.from('catalog_folders').select('id').eq('parent_id', b.id).limit(1);
    if (kid.data && kid.data.length) return fail('Kategori ini masih punya sub-kategori. Hapus atau pindahkan sub-kategorinya dulu.', 409);
    const { error } = await a.from('catalog_folders').delete().eq('id', b.id);
    if (error) return fail('Kategori belum terhapus.', 500, error);
    return NextResponse.json({ ok: true });
  }
  if (act === 'items-save') {
    /* simpan banyak produk sekaligus (impor daftar harga, pindah kategori). Tanpa foto. Urutan daftar dipertahankan lewat created_at. */
    const list = Array.isArray(b.items) ? b.items : [];
    if (!list.length || list.length > 200) return fail('Jumlah produk harus 1 sampai 200 per permintaan.');
    const ids = new Set(), rows = [];
    for (const it of list) {
      if (!it || !ID_RE.test(String(it.id || ''))) return fail('Id produk tidak valid.');
      if (ids.has(it.id)) return fail('Id produk dobel.');
      ids.add(it.id);
      const name = str(it.name, 120);
      if (!name) return fail('Nama produk tidak boleh kosong.');
      const price = Math.round(Number(it.price));
      if (!(price >= 0 && price <= 1e9)) return fail('Harga tidak valid.');
      const link = str(it.link, 500);
      if (link && !/^https:\/\//i.test(link)) return fail('Link harus diawali https://');
      if (it.folderId && !ID_RE.test(String(it.folderId))) return fail('Kategori tidak valid.');
      rows.push({ id: it.id, folder_id: it.folderId ? String(it.folderId) : null, name, variant: str(it.variant, 120), description: str(it.desc, 1000), price, in_stock: it.stock !== false, active: it.active !== false, link, updated_at: new Date().toISOString() });
    }
    const fids = [...new Set(rows.map(r => r.folder_id).filter(Boolean))];
    if (fids.length) {
      const ex = await a.from('catalog_folders').select('id').in('id', fids);
      const ok = new Set((ex.data || []).map(x => x.id));
      rows.forEach(r => { if (r.folder_id && !ok.has(r.folder_id)) r.folder_id = null; });
    }
    const have = await a.from('catalog_items').select('id').in('id', rows.map(r => r.id));
    const old = new Set((have.data || []).map(x => x.id));
    const base = Date.now();
    const fresh = rows.filter(r => !old.has(r.id)).map((r, k) => Object.assign(r, { created_at: new Date(base + k).toISOString() }));
    const upd = rows.filter(r => old.has(r.id));
    if (fresh.length) { const { error } = await a.from('catalog_items').upsert(fresh, { onConflict: 'id' }); if (error) return fail('Produk belum tersimpan.', 500, error); }
    if (upd.length) { const { error } = await a.from('catalog_items').upsert(upd, { onConflict: 'id' }); if (error) return fail('Produk belum tersimpan.', 500, error); }
    return NextResponse.json({ ok: true, saved: rows.length });
  }
  if (act === 'item-del') {
    if (!ID_RE.test(String(b.id || ''))) return fail('Id tidak valid.');
    const { error } = await a.from('catalog_items').delete().eq('id', b.id);
    if (error) return fail('Produk belum terhapus.', 500, error);
    return NextResponse.json({ ok: true });
  }
  if (act === 'item-save') {
    const it = b.item || {};
    if (!ID_RE.test(String(it.id || ''))) return fail('Id produk tidak valid.');
    const name = str(it.name, 120);
    if (!name) return fail('Nama produk tidak boleh kosong.');
    const price = Math.round(Number(it.price));
    if (!(price >= 0 && price <= 1e9)) return fail('Harga tidak valid.');
    const link = str(it.link, 500);
    if (link && !/^https:\/\//i.test(link)) return fail('Link harus diawali https://');
    let folder = it.folderId ? String(it.folderId) : null;
    if (folder) {
      if (!ID_RE.test(folder)) return fail('Kategori tidak valid.');
      const ex = await a.from('catalog_folders').select('id').eq('id', folder).maybeSingle();
      if (!ex.data) folder = null;
    }
    const v13 = await hasV13(a);
    const flags = { trend: it.trend === true, promo: it.promo === true, rec: it.rec === true };
    const vlabel = str(it.vlabel, 30);
    const vin = Array.isArray(it.vars) ? it.vars : [];
    if (vin.length > VAR_MAX) return fail('Maksimal ' + VAR_MAX + ' variasi per produk.');
    const vrows = [], vids = new Set();
    for (const v of vin) {
      if (!v || !ID_RE.test(String(v.id || ''))) return fail('Id variasi tidak valid.');
      if (vids.has(v.id)) return fail('Id variasi dobel.');
      vids.add(v.id);
      const vn = str(v.name, 60);
      if (!vn) return fail('Nama variasi tidak boleh kosong.');
      let vp = null;
      if (v.price !== null && v.price !== undefined && v.price !== '') { vp = Math.round(Number(v.price)); if (!(vp >= 0 && vp <= 1e9)) return fail('Harga variasi tidak valid.'); }
      vrows.push({ id: v.id, item_id: it.id, name: vn, price: vp, in_stock: v.stock !== false, pos: vrows.length });
    }
    if (!v13 && (vrows.length || vlabel || flags.trend || flags.promo || flags.rec)) return fail('Variasi dan label Trend, Promo, Recommended belum aktif di database. Jalankan SQL 13 (13-katalog-lengkap.sql) di Supabase, lalu coba lagi.', 409);
    if (vrows.length) {
      const own = await a.from('catalog_variants').select('id,item_id').in('id', vrows.map(x => x.id));
      if (own.error) return fail('Produk belum tersimpan.', 500, own.error);
      if ((own.data || []).some(x => x.item_id !== it.id)) return fail('Id variasi dipakai produk lain.');
    }
    const row = { id: it.id, folder_id: folder, name, variant: str(it.variant, 120), description: str(it.desc, 1000), price, in_stock: it.stock !== false, active: it.active !== false, link, updated_at: new Date().toISOString() };
    if (v13) Object.assign(row, flags, { var_label: vlabel });
    let pv = null;
    if (b.photo) {
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.photo));
      if (!m) return fail('Format foto tidak didukung.');
      const buf = Buffer.from(m[1], 'base64');
      if (buf.length > 180_000) return fail('Foto terlalu besar.');
      if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) return fail('File foto tidak valid.');
      row.photo = String(b.photo); row.photo_v = pv = Date.now();
    } else if (b.photoDel) { row.photo = ''; row.photo_v = 0; }
    const { error } = await a.from('catalog_items').upsert(row, { onConflict: 'id' });
    if (error) return fail('Produk belum tersimpan.', 500, error);
    if (v13) {
      const have = await a.from('catalog_variants').select('id').eq('item_id', it.id);
      if (have.error) return fail('Variasi belum tersimpan.', 500, have.error);
      const gone = (have.data || []).map(x => x.id).filter(x => !vids.has(x));
      if (gone.length) { const d = await a.from('catalog_variants').delete().in('id', gone); if (d.error) return fail('Variasi belum tersimpan.', 500, d.error); }
      if (vrows.length) { const u = await a.from('catalog_variants').upsert(vrows, { onConflict: 'id' }); if (u.error) return fail('Variasi belum tersimpan.', 500, u.error); }
    }
    return NextResponse.json({ ok: true, pv });
  }
  if (act === 'var-photo') {
    /* foto satu variasi (sudah dikecilkan di browser). Dikirim terpisah supaya permintaan tetap kecil. */
    if (!ID_RE.test(String(b.itemId || '')) || !ID_RE.test(String(b.varId || ''))) return fail('Id tidak valid.');
    if (!(await hasV13(a))) return fail('Jalankan SQL 13 (13-katalog-lengkap.sql) di Supabase dulu.', 409);
    const ex = await a.from('catalog_variants').select('id').eq('id', b.varId).eq('item_id', b.itemId).maybeSingle();
    if (!ex.data) return fail('Variasi tidak ditemukan. Simpan produknya dulu.', 404);
    if (b.del) {
      const { error } = await a.from('catalog_variants').update({ photo: '', photo_v: 0 }).eq('id', b.varId);
      if (error) return fail('Foto variasi belum terhapus.', 500, error);
      return NextResponse.json({ ok: true, pv: 0 });
    }
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.photo || ''));
    if (!m) return fail('Format foto tidak didukung.');
    const buf = Buffer.from(m[1], 'base64');
    if (buf.length > 180_000) return fail('Foto terlalu besar.');
    if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) return fail('File foto tidak valid.');
    const pv = Date.now();
    const { error } = await a.from('catalog_variants').update({ photo: String(b.photo), photo_v: pv }).eq('id', b.varId);
    if (error) return fail('Foto variasi belum tersimpan.', 500, error);
    return NextResponse.json({ ok: true, pv });
  }
  if (act === 'items-flag') {
    /* tandai banyak produk sekaligus sebagai Trend, Promo, atau Recommended */
    const ids = Array.isArray(b.ids) ? b.ids.map(String) : [];
    if (!ids.length || ids.length > 500 || !ids.every(x => ID_RE.test(x))) return fail('Pilihan produk tidak valid.');
    const key = String(b.key || '');
    if (!['trend', 'promo', 'rec'].includes(key)) return fail('Label tidak dikenal.');
    if (!(await hasV13(a))) return fail('Label Trend, Promo, Recommended belum aktif di database. Jalankan SQL 13 (13-katalog-lengkap.sql) di Supabase dulu.', 409);
    const { error } = await a.from('catalog_items').update({ [key]: b.value === true, updated_at: new Date().toISOString() }).in('id', ids);
    if (error) return fail('Label belum tersimpan.', 500, error);
    return NextResponse.json({ ok: true });
  }
  return fail('Aksi tidak dikenal.');
}
