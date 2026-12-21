/* pembatas sederhana per alamat IP (per instance server; cukup untuk menahan tebakan beruntun) */
const store = new Map();
export function hit(key, max, windowMs) {
  const now = Date.now();
  const e = store.get(key);
  if (!e || e.reset < now) { store.set(key, { n: 1, reset: now + windowMs }); if (store.size > 5000) for (const [k, v] of store) if (v.reset < now) store.delete(k); return true; }
  e.n++;
  return e.n <= max;
}
export function ipOf(req) {
  const f = req.headers.get('x-forwarded-for') || '';
  return (f.split(',')[0] || req.headers.get('x-real-ip') || 'x').trim();
}
