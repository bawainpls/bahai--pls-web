import { NextResponse } from 'next/server';
import { currentUser } from '../../../lib/supa';
import { deleteFile } from '../../../lib/drive';
import { TABLES } from '../../../lib/map.cjs';

const META = Object.fromEntries(TABLES.map(t => [t.t, t]));
const HEX32 = /^[0-9a-f]{32}$/;

function friendly(table, e) {
  const m = String((e && e.message) || e);
  if (e && e.code === '42501' || /row-level security|permission denied/i.test(m)) return 'Peranmu tidak punya izin mengubah data ini (' + table + ').';
  if (e && e.code === '23505') return 'Data yang sama sudah ada, kemungkinan baru dibuat pengguna lain. Muat ulang.';
  if (e && e.code === '23503') return 'Data terkait sudah berubah atau dihapus pengguna lain. Muat ulang.';
  if (e && e.code === '23514') return 'Ada isian yang tidak memenuhi aturan database (' + table + '): ' + m;
  if (e && e.code === 'P0001') return m;
  return 'Gagal menyimpan ke ' + table + ': ' + m;
}
const fail = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const { sb, user, profile } = await currentUser();
  if (!user) return fail('Belum login', 401);
  if (!profile || !profile.active) return fail('Akunmu belum diaktifkan.', 403);
  let body; try { body = await req.json(); } catch (e) { return fail('Permintaan tidak valid.'); }
  const ops = body && body.ops;
  if (!Array.isArray(ops) || ops.length > 200) return fail('Permintaan tidak valid.');
  let total = 0;
  for (const o of ops) {
    if (!o || !META[o.t]) return fail('Tabel tidak dikenal.');
    if (!Array.isArray(o.ins) || !Array.isArray(o.upd) || !Array.isArray(o.del)) return fail('Permintaan tidak valid.');
    total += o.ins.length + o.upd.length + o.del.length;
  }
  if (total > 3000) return fail('Perubahan terlalu besar sekaligus.');
  const driveToDelete = [];

  for (const o of ops) {
    const meta = META[o.t], t = o.t;
    try {
      if (o.ins.length) {
        if (meta.noIns) return fail('Data ' + t + ' tidak boleh ditambah dari sini.', 403);
        const rows = o.ins.map(r => {
          const x = Object.assign({}, r);
          if (t === 'order_history') { delete x.id; x.actor = user.id; }
          if (t === 'activity_log') { delete x.id; x.actor = user.id; x.actor_name = profile.name; }
          if (t === 'orders' && x.track_token !== undefined && !HEX32.test(String(x.track_token))) delete x.track_token;
          return x;
        });
        for (let i = 0; i < rows.length; i += 200) {
          const { error } = await sb.from(t).insert(rows.slice(i, i + 200));
          if (error) return fail(friendly(t, error), error.code === '42501' ? 403 : 409);
        }
      }
      for (const u of o.upd) {
        const set = {};
        Object.keys(u.set || {}).forEach(c => {
          if (meta.k.indexOf(c) >= 0 || (meta.noUpd || []).indexOf(c) >= 0) return;
          if (meta.only && meta.only.indexOf(c) < 0) return;
          set[c] = u.set[c];
        });
        if (!Object.keys(set).length) continue;
        const keyCols = Object.keys(u.key || {});
        if (keyCols.length !== meta.k.length || keyCols.some(c => meta.k.indexOf(c) < 0)) return fail('Kunci data tidak valid.');
        const { data, error } = await sb.from(t).update(set).match(u.key).select(meta.k[0]);
        if (error) return fail(friendly(t, error), error.code === '42501' ? 403 : 409);
        if (!data || !data.length) return fail('Peranmu tidak punya izin mengubah data ini, atau datanya sudah dihapus (' + t + ').', 403);
      }
      if (o.del.length) {
        if (meta.noDel) return fail('Data ' + t + ' tidak boleh dihapus dari sini.', 403);
        for (const k of o.del) {
          const keyCols = Object.keys(k || {});
          if (keyCols.length !== meta.k.length || keyCols.some(c => meta.k.indexOf(c) < 0)) return fail('Kunci data tidak valid.');
          if (t === 'reviews') {
            const { data: ph } = await sb.from('review_photos').select('drive_file_id').eq('review_id', k.id);
            (ph || []).forEach(p => driveToDelete.push(p.drive_file_id));
          }
          const { data, error } = await sb.from(t).delete().match(k).select(meta.k[0]);
          if (error) return fail(friendly(t, error), error.code === '42501' ? 403 : 409);
          if (!data || !data.length) {
            const { data: still } = await sb.from(t).select(meta.k[0]).match(k).limit(1);
            if (still && still.length) return fail('Peranmu tidak punya izin menghapus data ini (' + t + ').', 403);
          }
        }
      }
    } catch (e) { return fail(friendly(t, e), 500); }
  }
  driveToDelete.forEach(id => { deleteFile(id); });
  return NextResponse.json({ ok: true });
}
