import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const PUB_ = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function envOk() { return !!(URL_ && PUB_); }

/* klien atas nama pengguna yang login (aturan akses database berlaku) */
export async function userClient() {
  const jar = await cookies();
  return createServerClient(URL_, PUB_, {
    cookies: {
      getAll() { return jar.getAll(); },
      setAll(list) { try { list.forEach(c => jar.set(c.name, c.value, c.options)); } catch (e) { /* sudah dikirim */ } },
    },
  });
}

/* klien server dengan kunci rahasia: hanya untuk halaman customer, upload foto, dan pemeriksaan */
export function adminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!URL_ || !key) throw new Error('Kunci server belum diatur');
  return createClient(URL_, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/* pengguna login + profil aktif; null bila tidak boleh masuk */
export async function currentUser() {
  const sb = await userClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { sb, user: null, profile: null };
  const { data: profile } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
  return { sb, user, profile };
}
