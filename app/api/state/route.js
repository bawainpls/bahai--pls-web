import { NextResponse } from 'next/server';
import { currentUser } from '../../../lib/supa';

const SPEC = [
  ['settings', []], ['role_perms', ['role', 'module']], ['customers', ['id']], ['customer_names', ['id']], ['orders', ['id']],
  ['order_items', ['id']], ['order_history', ['id']], ['payments', ['id']], ['packages', ['id']], ['package_items', ['package_id', 'item_id']],
  ['package_fees', ['id']], ['shipments', ['package_id']], ['ledger', ['id']], ['reviews', ['id']], ['review_photos', ['id']], ['profiles', ['id']],
];

async function all(sb, table, order) {
  const out = []; const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    let q = sb.from(table).select('*');
    order.forEach(c => { q = q.order(c); });
    const { data, error } = await q.range(from, from + PAGE - 1);
    if (error) throw new Error(table + ': ' + error.message);
    out.push(...data);
    if (data.length < PAGE) break;
  }
  return out;
}

export async function GET() {
  const { sb, user, profile } = await currentUser();
  if (!user) return NextResponse.json({ error: 'Belum login' }, { status: 401 });
  if (!profile || !profile.active) return NextResponse.json({ error: 'Akunmu belum diaktifkan. Hubungi pemilik.' }, { status: 403 });
  try {
    const parts = await Promise.all(SPEC.map(([t, o]) => all(sb, t, o)));
    const rows = {}; SPEC.forEach(([t], i) => { rows[t] = parts[i]; });
    const { data: log } = await sb.from('activity_log').select('*').order('id', { ascending: false }).limit(400);
    rows.activity_log = log || [];
    rows.me = profile;
    return NextResponse.json({ rows });
  } catch (e) {
    return NextResponse.json({ error: 'Gagal membaca database: ' + e.message }, { status: 500 });
  }
}
