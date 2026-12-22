import { NextResponse } from 'next/server';
import { currentUser, adminClient } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';

const fail = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

/* foto profil milik sendiri: hanya kolom photo di baris profil pengguna yang sedang login */
export async function POST(req) {
  const { user, profile } = await currentUser();
  if (!user) return fail('Belum login', 401);
  if (!profile || !profile.active) return fail('Akunmu belum aktif.', 403);
  if (!hit('av:' + user.id + ':' + ipOf(req), 20, 60 * 60 * 1000)) return fail('Terlalu banyak percobaan. Coba lagi nanti.', 429);
  if (Number(req.headers.get('content-length') || 0) > 300_000) return fail('Foto terlalu besar.', 413);
  let b; try { b = await req.json(); } catch (e) { return fail('Permintaan tidak valid.'); }
  const photo = String((b && b.photo) || '');
  if (photo !== '') {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(photo);
    if (!m) return fail('Format foto tidak didukung.');
    const buf = Buffer.from(m[1], 'base64');
    if (buf.length > 80_000) return fail('Foto terlalu besar.');
    if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) return fail('File foto tidak valid.');
  }
  const { error } = await adminClient().from('profiles').update({ photo }).eq('id', user.id);
  if (error) return fail('Foto belum tersimpan. Coba lagi.', 500);
  return NextResponse.json({ ok: true });
}
