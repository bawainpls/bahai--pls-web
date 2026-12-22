import { NextResponse } from 'next/server';
import { currentUser, adminClient } from '../../../../lib/supa';
import { downloadFile } from '../../../../lib/drive';
import { hit, ipOf } from '../../../../lib/limit';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const nf = () => new NextResponse('Not found', { status: 404 });

export async function GET(req, { params }) {
  const { id } = await params;
  if (!UUID.test(id || '')) return nf();
  let fileId = null;
  const t = new URL(req.url).searchParams.get('t');
  const { sb, user, profile } = await currentUser();
  if (user && profile && profile.active) {
    const { data } = await sb.from('review_photos').select('drive_file_id').eq('id', id).maybeSingle();
    if (data) fileId = data.drive_file_id;
  }
  if (!fileId && t && /^[0-9a-f]{32}$/.test(t)) {
    if (!hit('ph:' + ipOf(req), 300, 60 * 1000)) return new NextResponse('Too many', { status: 429 });
    const a = adminClient();
    const { data: ph } = await a.from('review_photos').select('drive_file_id,review_id').eq('id', id).maybeSingle();
    if (ph) {
      const { data: rv } = await a.from('reviews').select('order_id').eq('id', ph.review_id).maybeSingle();
      if (rv) {
        const { data: od } = await a.from('orders').select('id').eq('id', rv.order_id).eq('track_token', t).maybeSingle();
        if (od) fileId = ph.drive_file_id;
      }
    }
  }
  if (!fileId) {
    // foto review yang sudah disetujui admin boleh dilihat publik (halaman testimoni)
    if (!hit('ph:' + ipOf(req), 300, 60 * 1000)) return new NextResponse('Too many', { status: 429 });
    const a = adminClient();
    const { data: ph } = await a.from('review_photos').select('drive_file_id,review_id').eq('id', id).maybeSingle();
    if (ph) {
      const { data: rv } = await a.from('reviews').select('status').eq('id', ph.review_id).maybeSingle();
      if (rv && rv.status === 'shown') fileId = ph.drive_file_id;
    }
  }
  if (!fileId) return nf();
  try {
    const r = await downloadFile(fileId);
    return new NextResponse(r.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff', 'content-disposition': 'inline' } });
  } catch (e) { return nf(); }
}
