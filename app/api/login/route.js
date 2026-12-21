import { NextResponse } from 'next/server';
import { userClient, envOk } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';

export async function POST(req) {
  if (!envOk()) return NextResponse.json({ error: 'Server belum dikonfigurasi (kunci Supabase belum diisi).' }, { status: 500 });
  if (!hit('login:' + ipOf(req), 15, 10 * 60 * 1000)) return NextResponse.json({ error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' }, { status: 429 });
  let b = {}; try { b = await req.json(); } catch (e) { /* kosong */ }
  const email = String(b.email || '').trim().toLowerCase(), password = String(b.password || '');
  if (!email || !password || email.length > 200 || password.length > 200) return NextResponse.json({ error: 'Isi email dan kata sandi.' }, { status: 400 });
  const sb = await userClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) return NextResponse.json({ error: 'Email atau kata sandi salah.' }, { status: 401 });
  const { data: p } = await sb.from('profiles').select('active').eq('id', data.user.id).maybeSingle();
  if (!p || !p.active) { await sb.auth.signOut(); return NextResponse.json({ error: 'Akunmu belum diaktifkan. Hubungi pemilik.' }, { status: 403 }); }
  return NextResponse.json({ ok: true });
}
