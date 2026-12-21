import { NextResponse } from 'next/server';
import { adminClient } from '../../../lib/supa';
import { uploadJpeg, driveReady } from '../../../lib/drive';
import { hit, ipOf } from '../../../lib/limit';

const fail = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const KNOWN = /^(Link tidak valid|Review baru bisa ditulis|Rating harus|Teks maksimal|Order ini sudah punya review)/;

export async function POST(req) {
  if (!hit('rv:' + ipOf(req), 12, 60 * 60 * 1000)) return fail('Terlalu banyak percobaan. Coba lagi nanti.', 429);
  const len = Number(req.headers.get('content-length') || 0);
  if (len > 4_200_000) return fail('Foto terlalu besar. Kurangi jumlah foto lalu coba lagi.', 413);
  let b; try { b = await req.json(); } catch (e) { return fail('Permintaan tidak valid.'); }
  const token = String((b && b.token) || ''), rating = Number(b && b.rating), text = String((b && b.text) || '').trim();
  const photos = Array.isArray(b && b.photos) ? b.photos : [];
  if (!/^[0-9a-f]{32}$/.test(token)) return fail('Link tidak valid.');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('Pilih rating 1 sampai 5 bintang.');
  if (text.length > 600) return fail('Review maksimal 600 karakter.');
  if (photos.length > 3) return fail('Maksimal 3 foto.');
  const bufs = [];
  for (const p of photos) {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(p || ''));
    if (!m) return fail('Format foto tidak didukung.');
    const buf = Buffer.from(m[1], 'base64');
    if (buf.length > 1_500_000) return fail('Salah satu foto terlalu besar.');
    if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) return fail('File foto tidak valid.');
    bufs.push(buf);
  }
  const sb = adminClient();
  const { data: rid, error } = await sb.rpc('submit_review', { p_token: token, p_rating: rating, p_text: text });
  if (error) {
    const m = String(error.message || '');
    return fail(KNOWN.test(m) ? m : 'Review belum bisa dikirim. Coba lagi nanti.', KNOWN.test(m) ? 400 : 500);
  }
  let failed = 0;
  for (let i = 0; i < bufs.length; i++) {
    try {
      if (!driveReady()) throw new Error('drive');
      const fid = await uploadJpeg(rid + '-' + (i + 1) + '.jpg', bufs[i]);
      const { error: e2 } = await sb.from('review_photos').insert({ review_id: rid, drive_file_id: fid, sort: i });
      if (e2) throw e2;
    } catch (e) { failed++; }
  }
  return NextResponse.json({ ok: true, id: rid, photosFailed: failed });
}
