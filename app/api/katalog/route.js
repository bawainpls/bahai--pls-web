import { NextResponse } from 'next/server';
import { adminClient } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';
import { mapCatalog } from '../../../lib/catalog';

export const dynamic = 'force-dynamic';

/* Halaman katalog publik: hanya barang berstatus tampil. Tanpa link toko asal dan tanpa data internal. */
export async function GET(req) {
  if (!hit('kat:' + ipOf(req), 120, 60 * 1000)) return NextResponse.json({ error: 'Terlalu banyak permintaan' }, { status: 429 });
  try {
    const a = adminClient();
    const [f, i, s] = await Promise.all([
      a.from('catalog_folders').select('id,name').order('pos', { ascending: true }).order('created_at', { ascending: true }),
      a.from('catalog_items').select('id,folder_id,name,variant,description,price,in_stock,active,photo_v').eq('active', true).order('name', { ascending: true }).limit(1000),
      a.from('settings').select('wa_order').limit(1).maybeSingle(),
    ]);
    if (f.error) throw f.error;
    if (i.error) throw i.error;
    return NextResponse.json({ catalog: mapCatalog(f.data, i.data, false), wa: (s.data && s.data.wa_order) || '' });
  } catch (e) {
    return NextResponse.json({ error: 'Katalog belum bisa dimuat' }, { status: 500 });
  }
}
