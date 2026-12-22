import { NextResponse } from 'next/server';
import { adminClient } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';
import { maskName } from '../../../lib/map.cjs';

export const dynamic = 'force-dynamic';

/* Halaman publik: hanya review berstatus "shown" (sudah disetujui admin).
   Yang keluar hanya nama yang disamarkan, bintang, teks, tanggal, dan id foto.
   Tidak ada id customer, id order, nomor WA, atau data lain. */
export async function GET(req) {
  if (!hit('tst:' + ipOf(req), 120, 60 * 1000)) return NextResponse.json({ error: 'Terlalu banyak permintaan' }, { status: 429 });
  try {
    const a = adminClient();
    const rv = await a.from('reviews').select('id,rating,text,created_at,customer_id').eq('status', 'shown').order('created_at', { ascending: false }).limit(100);
    if (rv.error) throw rv.error;
    const rows = rv.data || [];
    let photos = [], names = [];
    if (rows.length) {
      const ids = rows.map(r => r.id), cids = [...new Set(rows.map(r => r.customer_id))];
      const [ph, cu] = await Promise.all([
        a.from('review_photos').select('id,review_id,sort').in('review_id', ids).order('sort', { ascending: true }),
        a.from('customers').select('id,name').in('id', cids),
      ]);
      if (ph.error) throw ph.error;
      if (cu.error) throw cu.error;
      photos = ph.data || []; names = cu.data || [];
    }
    const nameBy = Object.fromEntries(names.map(c => [c.id, c.name]));
    const phBy = {};
    photos.forEach(p => { (phBy[p.review_id] = phBy[p.review_id] || []).push(p.id); });
    return NextResponse.json({
      reviews: rows.map(r => ({
        id: r.id, name: maskName(nameBy[r.customer_id]), rating: r.rating, text: r.text || '',
        date: String(r.created_at).slice(0, 10), created: r.created_at, photos: phBy[r.id] || [],
      })),
    });
  } catch (e) {
    return NextResponse.json({ error: 'Halaman belum bisa dimuat' }, { status: 500 });
  }
}
