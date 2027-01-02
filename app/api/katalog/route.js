import { NextResponse } from 'next/server';
import { adminClient } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';
import { mapCatalog, hasV13, ITEM_COLS, ITEM_COLS13, VAR_COLS } from '../../../lib/catalog';

export const dynamic = 'force-dynamic';

/* Halaman katalog publik: hanya barang berstatus tampil. Tanpa link toko asal dan tanpa data internal. */
export async function GET(req) {
  if (!hit('kat:' + ipOf(req), 120, 60 * 1000)) return NextResponse.json({ error: 'Terlalu banyak permintaan' }, { status: 429 });
  try {
    const a = adminClient();
    const v13 = await hasV13(a);
    let [f, i, s, vr] = await Promise.all([
      a.from('catalog_folders').select('id,name,parent_id').order('pos', { ascending: true }).order('created_at', { ascending: true }),
      a.from('catalog_items').select(v13 ? ITEM_COLS13 : ITEM_COLS).eq('active', true).order('created_at', { ascending: true }).order('id', { ascending: true }).limit(2000),
      a.from('settings').select('wa_order').limit(1).maybeSingle(),
      v13 ? a.from('catalog_variants').select(VAR_COLS).order('pos', { ascending: true }).limit(20000) : Promise.resolve({ data: [] }),
    ]);
    if (f.error) f = await a.from('catalog_folders').select('id,name').order('pos', { ascending: true }).order('created_at', { ascending: true });
    if (f.error) throw f.error;
    if (i.error) throw i.error;
    if (vr.error) throw vr.error;
    const live = new Set((i.data || []).map(x => x.id));
    const vars = (vr.data || []).filter(v => live.has(v.item_id));
    return NextResponse.json({ catalog: mapCatalog(f.data, i.data, false, vars), wa: (s.data && s.data.wa_order) || '' });
  } catch (e) {
    return NextResponse.json({ error: 'Katalog belum bisa dimuat' }, { status: 500 });
  }
}
