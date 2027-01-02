import { NextResponse } from 'next/server';
import { adminClient } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';
import { ID_RE, hasV13 } from '../../../lib/catalog';

export const dynamic = 'force-dynamic';
const fail = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

/* Pesanan dari halaman katalog (tanpa login). Harga dihitung ulang di server dari katalog, bukan dari kiriman browser. */
export async function POST(req) {
  if (!hit('kpesan:' + ipOf(req), 5, 10 * 60 * 1000)) return fail('Terlalu banyak pesanan dari perangkat ini. Coba lagi beberapa menit lagi.', 429);
  if (!hit('kpesan:all', 300, 60 * 60 * 1000)) return fail('Sistem sedang ramai. Coba lagi nanti atau kirim lewat WhatsApp.', 429);
  if (Number(req.headers.get('content-length') || 0) > 20_000) return fail('Data terlalu besar.', 413);
  let b; try { b = await req.json(); } catch (e) { return fail('Permintaan tidak valid.'); }
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const name = str(b.name, 80), wa = String(b.wa || '').replace(/\D/g, ''), address = str(b.address, 400), note = str(b.note, 200);
  if (name.length < 2) return fail('Isi nama kamu.');
  if (wa.length < 9 || wa.length > 15) return fail('Isi nomor WhatsApp yang benar (9 sampai 15 angka).');
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 40) return fail('Keranjang kosong atau terlalu banyak barang.');
  const want = new Map();
  for (const x of b.items) {
    const id = String((x && x.id) || ''), vid = String((x && x.v) || '');
    if (!ID_RE.test(id) || (vid && !ID_RE.test(vid))) return fail('Data keranjang tidak valid.');
    const q = Math.max(1, Math.min(99, parseInt(x.q, 10) || 0));
    if (!q) return fail('Jumlah barang tidak valid.');
    const key = id + '~' + vid;
    want.set(key, { id, vid, q: Math.min(99, ((want.get(key) || {}).q || 0) + q) });
  }
  try {
    const a = adminClient();
    const open = await a.from('catalog_requests').select('id', { count: 'exact', head: true }).eq('status', 'baru');
    if ((open.count || 0) >= 300) return fail('Antrean pesanan penuh. Kirim lewat WhatsApp saja ya.', 429);
    const v13 = await hasV13(a);
    const ids = [...new Set([...want.values()].map(w => w.id))];
    const { data, error } = await a.from('catalog_items').select(v13 ? 'id,name,variant,price,in_stock,active,var_label' : 'id,name,variant,price,in_stock,active').in('id', ids);
    if (error) throw error;
    const vr = v13 ? await a.from('catalog_variants').select('id,item_id,name,price,in_stock').in('item_id', ids) : { data: [] };
    if (vr.error) throw vr.error;
    const byItem = new Map((data || []).map(i => [i.id, i]));
    const vmap = new Map((vr.data || []).map(v => [v.id, v]));
    const hasVars = new Set((vr.data || []).map(v => v.item_id));
    const lines = [];
    for (const w of want.values()) {
      const i = byItem.get(w.id);
      if (!i || !i.active || !i.in_stock) continue;
      let price = Number(i.price), variant = i.variant || '', vid = '';
      if (hasVars.has(i.id)) {
        /* produk bervariasi: variasi wajib dipilih, harga dan stok mengikuti variasi itu */
        const v = vmap.get(w.vid);
        if (!v || v.item_id !== i.id || !v.in_stock) continue;
        if (v.price !== null && v.price !== undefined) price = Number(v.price);
        variant = [variant, (i.var_label ? i.var_label + ': ' : '') + v.name].filter(Boolean).join(', ');
        vid = v.id;
      } else if (w.vid) continue;
      lines.push({ id: i.id, vid, name: i.name, variant, price, qty: w.q });
    }
    if (!lines.length) return fail('Barang di keranjang sudah tidak tersedia. Muat ulang halaman katalog.');
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const id = 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const ins = await a.from('catalog_requests').insert({ id, name, wa, address, note, items: lines, total });
    if (ins.error) throw ins.error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail('Pesanan belum terkirim. Coba lagi atau kirim lewat WhatsApp.', 500);
  }
}
