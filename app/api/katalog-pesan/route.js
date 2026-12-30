import { NextResponse } from 'next/server';
import { adminClient } from '../../../lib/supa';
import { hit, ipOf } from '../../../lib/limit';
import { ID_RE } from '../../../lib/catalog';

export const dynamic = 'force-dynamic';
const fail = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

/* Pesanan dari halaman katalog (tanpa login). Harga dihitung ulang di server dari katalog, bukan dari kiriman browser. */
export async function POST(req) {
  if (!hit('kpesan:' + ipOf(req), 5, 10 * 60 * 1000)) return fail('Terlalu banyak pesanan dari perangkat ini. Coba lagi beberapa menit lagi.', 429);
  if (!hit('kpesan:all', 300, 60 * 60 * 1000)) return fail('Sistem sedang ramai. Coba lagi nanti atau kirim lewat WhatsApp.', 429);
  if (Number(req.headers.get('content-length') || 0) > 20_000) return fail('Data terlalu besar.', 413);
  let b; try { b = await req.json(); } catch (e) { return fail('Permintaan tidak valid.'); }
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const name = str(b.name, 80), wa = String(b.wa || '').replace(/\D/g, ''), address = str(b.address, 400), note = str(b.note, 200);
  if (name.length < 2) return fail('Isi nama kamu.');
  if (wa.length < 9 || wa.length > 15) return fail('Isi nomor WhatsApp yang benar (9 sampai 15 angka).');
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 40) return fail('Keranjang kosong atau terlalu banyak barang.');
  const want = new Map();
  for (const x of b.items) {
    const id = String((x && x.id) || '');
    if (!ID_RE.test(id)) return fail('Data keranjang tidak valid.');
    const q = Math.max(1, Math.min(99, parseInt(x.q, 10) || 0));
    if (!q) return fail('Jumlah barang tidak valid.');
    want.set(id, Math.min(99, (want.get(id) || 0) + q));
  }
  try {
    const a = adminClient();
    const open = await a.from('catalog_requests').select('id', { count: 'exact', head: true }).eq('status', 'baru');
    if ((open.count || 0) >= 300) return fail('Antrean pesanan penuh. Kirim lewat WhatsApp saja ya.', 429);
    const { data, error } = await a.from('catalog_items').select('id,name,variant,price,in_stock,active').in('id', [...want.keys()]);
    if (error) throw error;
    const lines = (data || []).filter(i => i.active && i.in_stock).map(i => ({ id: i.id, name: i.name, variant: i.variant || '', price: Number(i.price), qty: want.get(i.id) }));
    if (!lines.length) return fail('Barang di keranjang sudah tidak tersedia. Muat ulang halaman katalog.');
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const id = 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const ins = await a.from('catalog_requests').insert({ id, name, wa, address, note, items: lines, total });
    if (ins.error) throw ins.error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail('Pesanan belum terkirim. Coba lagi atau kirim lewat WhatsApp.', 500);
  }
}
