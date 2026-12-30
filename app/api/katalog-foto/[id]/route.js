import { NextResponse } from 'next/server';
import { adminClient, currentUser } from '../../../../lib/supa';
import { hit, ipOf } from '../../../../lib/limit';
import { ID_RE } from '../../../../lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { id } = await params;
  if (!ID_RE.test(id)) return new NextResponse('Not found', { status: 404 });
  if (!hit('katf:' + ipOf(req), 600, 60 * 1000)) return new NextResponse('Terlalu banyak permintaan', { status: 429 });
  const { data } = await adminClient().from('catalog_items').select('photo,active').eq('id', id).maybeSingle();
  if (!data || !data.photo) return new NextResponse('Not found', { status: 404 });
  if (!data.active) { const { user } = await currentUser(); if (!user) return new NextResponse('Not found', { status: 404 }); }
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(data.photo);
  if (!m) return new NextResponse('Not found', { status: 404 });
  return new NextResponse(Buffer.from(m[1], 'base64'), { status: 200, headers: { 'content-type': 'image/jpeg', 'cache-control': data.active ? 'public, max-age=3600' : 'private, max-age=60' } });
}
