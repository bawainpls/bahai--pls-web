import { NextResponse } from 'next/server';
import { userClient } from '../../../lib/supa';
export async function POST() {
  try { const sb = await userClient(); await sb.auth.signOut(); } catch (e) { /* abaikan */ }
  return NextResponse.json({ ok: true });
}
