import { NextResponse } from 'next/server';
import { adminClient } from '../../../../lib/supa';
import { hit, ipOf } from '../../../../lib/limit';

export async function GET(req, { params }) {
  const { token } = await params;
  if (!/^[0-9a-f]{32}$/.test(token || '')) return NextResponse.json({ error: 'Link tidak valid' }, { status: 404 });
  if (!hit('trk:' + ipOf(req), 120, 60 * 1000)) return NextResponse.json({ error: 'Terlalu banyak permintaan' }, { status: 429 });
  try {
    const { data, error } = await adminClient().rpc('get_tracking', { p_token: token });
    if (error) throw error;
    if (data) return NextResponse.json({ track: data });
    const c = await adminClient().rpc('get_tracking_customer', { p_token: token });
    if (c.error) throw c.error;
    if (!c.data) return NextResponse.json({ error: 'Link tidak ditemukan' }, { status: 404 });
    return NextResponse.json({ multi: c.data });
  } catch (e) {
    return NextResponse.json({ error: 'Halaman belum bisa dimuat' }, { status: 500 });
  }
}
