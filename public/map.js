/* Pemetaan antara baris database (Supabase) dan bentuk data aplikasi.
   Dipakai di server (Next.js) dan di browser (disalin ke public/map.js). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BMap = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const N = v => (v === null || v === undefined || v === '' ? null : Number(v));
  const N0 = v => Number(v) || 0;
  const D = v => (v ? String(v).slice(0, 10) : null);
  const S = v => (v === null || v === undefined ? '' : String(v));
  const B = v => v === true || v === 't' || v === 'true';
  const J = v => { if (Array.isArray(v)) return v; try { const x = JSON.parse(v); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
  const TS = v => (v ? new Date(v).toISOString() : '');
  const numOf = s => { const m = /(\d+)$/.exec(String(s || '')); return m ? +m[1] : 0; };

  /* tabel, kolom kunci, urutan tulis, kolom yang tidak boleh diubah, mode */
  const TABLES = [
    { t: 'customers', k: ['id'], noUpd: ['created_at'] },
    { t: 'orders', k: ['id'], noUpd: ['created_at', 'track_token'] },
    { t: 'order_items', k: ['id'], noUpd: [] },
    { t: 'order_history', k: ['order_id', 'at', 'text'], append: true },
    { t: 'payments', k: ['id'], noUpd: ['created_at'] },
    { t: 'packages', k: ['id'], noUpd: ['created_at'] },
    { t: 'package_items', k: ['package_id', 'item_id'], noUpd: [] },
    { t: 'package_fees', k: ['fid'], noUpd: [] },
    { t: 'shipments', k: ['package_id'], noUpd: [] },
    { t: 'ledger', k: ['id'], noUpd: ['created_at'] },
    { t: 'reviews', k: ['id'], only: ['status'], noIns: true },
    { t: 'settings', k: ['id'], noIns: true, noDel: true },
    { t: 'role_perms', k: ['role', 'module'], noIns: true, noDel: true },
    { t: 'profiles', k: ['id'], only: ['name', 'phone', 'role', 'active'], noIns: true, noDel: true },
    { t: 'activity_log', k: ['at', 'action', 'entity_id'], append: true },
  ];
  const MODS = ['customers', 'orders', 'payments', 'purchasing', 'receiving', 'packing', 'shipping', 'finance', 'settings'];

  /* ---------- baris -> db aplikasi ---------- */
  function fromRows(R, photoSuffix) {
    const A = k => R[k] || [];
    const sfx = photoSuffix || '';
    const me = R.me || null;
    const db = { settings: {}, customers: [], orders: [], payments: [], log: [], seq: { c: 0, o: 0, p: 0, k: 0, l: 0, v: 0, u: 0 },
      packages: [], ledger: [], seen: {}, demo: false, users: [], perms: {}, me: me ? me.id : '', reviews: [], real: true };

    const st = (A('settings')[0]) || {};
    db.settings = { rate: N0(st.rate) || 2300, feePct: N0(st.fee_pct), rateKg: N0(st.rate_kg), rate100: N0(st.rate_100),
      volDiv: N0(st.vol_div) || 6000, volRateKg: N0(st.vol_rate_kg), volRate100: N0(st.vol_rate_100), volRateL: N0(st.vol_rate_l) || 6000,
      packOpts: Array.isArray(st.pack_opts) ? st.pack_opts : J(st.pack_opts), pay: S(st.pay_info), waOrder: S(st.wa_order) };

    A('profiles').forEach(p => db.users.push({ id: p.id, name: S(p.name), email: S(p.email), phone: S(p.phone), photo: S(p.photo), role: p.role, active: B(p.active) }));
    if (me && !db.users.some(u => u.id === me.id)) db.users.push({ id: me.id, name: S(me.name), email: S(me.email), phone: S(me.phone), photo: S(me.photo), role: me.role, active: B(me.active) });
    MODS.forEach(m => { });
    A('role_perms').forEach(r => { (db.perms[r.role] = db.perms[r.role] || {})[r.module] = N0(r.level); });

    const seen = {};
    A('customers').forEach(c => {
      seen[c.id] = 1;
      db.customers.push({ id: c.id, name: S(c.name), wa: S(c.wa), city: S(c.city), address: S(c.address), note: S(c.note),
        created: D(c.created_at) || '', archived: B(c.archived), token: S(c.track_token),
        social: c.social_type && c.social_handle ? { type: c.social_type, handle: c.social_handle } : null });
    });
    A('customer_names').forEach(c => { if (!seen[c.id]) db.customers.push({ id: c.id, name: S(c.name), wa: '', city: '', address: '', note: '', created: '', archived: false, social: null, stub: true }); });
    db.customers.sort((a, b) => (a.id < b.id ? -1 : 1));

    const itemsBy = {}; A('order_items').slice().sort((a, b) => (N0(a.pos) - N0(b.pos)) || (a.id < b.id ? -1 : 1)).forEach(i => {
      (itemsBy[i.order_id] = itemsBy[i.order_id] || []).push({ id: i.id, name: S(i.name), variant: S(i.variant), link: S(i.link), ref: S(i.ref),
        vol: B(i.vol), dl: i.dl == null ? '' : N0(i.dl), dw: i.dw == null ? '' : N0(i.dw), dh: i.dh == null ? '' : N0(i.dh),
        qty: N0(i.qty), rmb: N0(i.rmb), cur: (i.price_cur === 'IDR' || i.cur === 'IDR') ? 'IDR' : 'CNY', grams: i.grams == null ? '' : N0(i.grams), actual: N(i.actual), boughtOn: D(i.bought_on),
        status: i.status, recv: N0(i.recv), cond: S(i.cond) });
    });
    const histBy = {}; A('order_history').slice().sort((a, b) => (TS(a.at) < TS(b.at) ? -1 : 1)).forEach(h => { (histBy[h.order_id] = histBy[h.order_id] || []).push({ t: S(h._t || h.at), text: S(h.text) }); });
    const custOf = {};
    A('orders').forEach(o => {
      custOf[o.id] = o.customer_id;
      db.orders.push({ id: o.id, customerId: o.customer_id, date: D(o.date), platform: S(o.platform), rate: N0(o.rate), feePct: N0(o.fee_pct), extra: N0(o.extra),
        note: S(o.note), cancelled: B(o.cancelled), items: itemsBy[o.id] || [], history: histBy[o.id] || [], type: o.type,
        rateKg: N0(o.rate_kg), rate100: N0(o.rate_100), volDiv: N0(o.vol_div) || 6000, volRateKg: N0(o.vol_rate_kg), volRate100: N0(o.vol_rate_100), volRateL: N0(o.vol_rate_l),
        cap: B(o.cap), billGoods: B(o.bill_goods), token: o.track_token || '',
        wmode: (o.weigh_mode === 'order' || o.weigh_mode === 'batch') ? 'order' : 'item', wbatch: o.weigh_mode === 'batch', noWeight: o.weigh_mode === 'none', weighG: o.weigh_g == null ? null : N0(o.weigh_g), weighAt: o.weigh_at ? S(o.weigh_at) : null });
    });
    db.orders.sort((a, b) => (a.id < b.id ? -1 : 1));

    A('payments').forEach(p => db.payments.push({ id: p.id, orderId: p.order_id, customerId: custOf[p.order_id] || '', date: D(p.date), amount: N0(p.amount),
      type: p.type, method: S(p.method), note: S(p.note), created: S(p.created_at) }));
    db.payments.sort((a, b) => (a.id < b.id ? -1 : 1));

    const pi = {}, pf = {}, sh = {};
    A('package_items').forEach(x => (pi[x.package_id] = pi[x.package_id] || []).push({ orderId: x.order_id, itemId: x.item_id, qty: N0(x.qty), g: N0(x.grams) }));
    A('package_fees').slice().sort((a, b) => N0(a.id) - N0(b.id)).forEach(f => (pf[f.package_id] = pf[f.package_id] || []).push({ id: f.fid || ('f' + f.id), orderId: f.order_id, label: S(f.label), amount: N0(f.amount) }));
    A('shipments').forEach(s => { sh[s.package_id] = s; });
    A('packages').forEach(k => {
      const s = sh[k.id];
      db.packages.push({ id: k.id, customerId: k.customer_id, items: (pi[k.id] || []).sort((a, b) => (a.itemId < b.itemId ? -1 : 1)), grams: N0(k.grams), note: S(k.note), status: k.status,
        created: S(k.created_at), history: J(k.history), fees: pf[k.id] || [],
        ship: s ? { status: s.status, method: s.method, courier: S(s.courier), checkoutUrl: S(s.checkout_url), tracking: S(s.tracking), cost: N0(s.cost),
          shipDate: D(s.ship_date) || '', arriveDate: D(s.arrive_date) || '', notes: S(s.notes), history: J(s.history), deliv: s.deliv || 'courier', pickup: S(s.pickup) }
          : { status: 'waiting', method: 'Handcarry', courier: '', checkoutUrl: '', tracking: '', cost: 0, shipDate: '', arriveDate: '', notes: '', history: [], deliv: 'courier', pickup: '', stub: true } });
    });
    db.packages.sort((a, b) => (a.id < b.id ? -1 : 1));

    A('ledger').forEach(l => db.ledger.push({ id: l.id, date: D(l.date), kind: l.dir, cat: l.category, amount: N0(l.amount), note: S(l.note), created: S(l.created_at) }));
    db.ledger.sort((a, b) => (a.id < b.id ? -1 : 1));

    const phBy = {}; A('review_photos').slice().sort((a, b) => N0(a.sort) - N0(b.sort)).forEach(p => (phBy[p.review_id] = phBy[p.review_id] || []).push('/api/photo/' + p.id + (p._t ? '?t=' + p._t : sfx)));
    A('reviews').forEach(r => db.reviews.push({ id: r.id, orderId: r.order_id, customerId: r.customer_id, rating: N0(r.rating), text: S(r.text),
      photos: phBy[r.id] || [], date: D(r.created_at), status: r.status, created: S(r.created_at) }));
    db.reviews.sort((a, b) => (a.id < b.id ? -1 : 1));

    A('activity_log').slice().sort((a, b) => (TS(a.at) < TS(b.at) ? -1 : 1)).forEach(l => db.log.push({ t: S(l._t || l.at), text: S(l.action), orderId: l.entity_id || null, by: S(l.actor_name) }));

    db.seq.c = Math.max(0, ...db.customers.map(x => numOf(x.id)));
    db.seq.o = Math.max(0, ...db.orders.map(x => numOf(x.id)));
    db.seq.p = Math.max(0, ...db.payments.map(x => numOf(x.id)));
    db.seq.k = Math.max(0, ...db.packages.map(x => numOf(x.id)));
    db.seq.l = Math.max(0, ...db.ledger.map(x => numOf(x.id)));
    db.seq.v = Math.max(0, ...db.reviews.map(x => numOf(x.id)));
    db.seq.u = db.users.length;
    return db;
  }

  /* halaman customer: payload get_tracking -> baris */
  function trackRows(T, token) {
    const o = T.order, rows = {
      me: null,
      settings: [{ rate: o.rate }],
      customers: [{ id: o.customer_id, name: (T.customer && T.customer.name) || '', created_at: o.date }],
      orders: [{ id: o.id, customer_id: o.customer_id, date: o.date, platform: o.platform, rate: o.rate, fee_pct: o.fee_pct, extra: o.extra, cancelled: o.cancelled,
        type: o.type, rate_kg: o.rate_kg, rate_100: o.rate_100, vol_div: o.vol_div, vol_rate_kg: o.vol_rate_kg, vol_rate_100: o.vol_rate_100, vol_rate_l: o.vol_rate_l, cap: o.cap, bill_goods: o.bill_goods, track_token: token,
        weigh_mode: o.weigh_mode, weigh_g: o.weigh_g, weigh_at: o.weigh_at }],
      order_items: (T.items || []).map((i, n) => Object.assign({ order_id: o.id, pos: n }, i)),
      payments: (T.payments || []).map(p => Object.assign({ order_id: o.id }, p)),
      packages: [], package_items: [], package_fees: [], shipments: [], reviews: [], review_photos: [],
    };
    (T.packages || []).forEach(k => {
      rows.packages.push({ id: k.id, customer_id: o.customer_id, grams: k.grams, status: k.status, history: [] });
      (k.items || []).forEach(x => rows.package_items.push({ package_id: k.id, order_id: x.order_id, item_id: x.item_id, qty: x.qty, grams: x.g }));
      (k.fees || []).forEach(f => rows.package_fees.push({ package_id: k.id, order_id: f.order_id, label: f.label, amount: f.amount, fid: f.id }));
      if (k.ship) rows.shipments.push({ package_id: k.id, cost: 0, notes: '', history: [], status: k.ship.status, method: k.ship.method, courier: k.ship.courier,
        checkout_url: k.ship.checkout_url, tracking: k.ship.tracking, deliv: k.ship.deliv, pickup: k.ship.pickup, ship_date: k.ship.ship_date, arrive_date: k.ship.arrive_date });
    });
    if (T.review) {
      rows.reviews.push(T.review);
      (T.review.photos || []).forEach((id, n) => rows.review_photos.push({ id, review_id: T.review.id, sort: n, _t: token }));
    }
    return rows;
  }
  function fromTracking(T, token) {
    const db = fromRows(trackRows(T, token), '');
    db.pub = true; db.users = []; db.me = '';
    return db;
  }
  /* satu link untuk semua pesanan satu customer */
  function fromTrackingMulti(M, ctoken) {
    const all = (M.orders || []).filter(Boolean).map(T => trackRows(T, T.order.track_token));
    const rows = { me: null, settings: [{ rate: all[0] ? all[0].settings[0].rate : 2300 }], customers: [{ id: M.customer.id, name: M.customer.name, created_at: '', track_token: ctoken }] };
    const seen = {};
    ['orders', 'order_items', 'payments', 'packages', 'package_items', 'package_fees', 'shipments', 'reviews', 'review_photos'].forEach(t => {
      rows[t] = [];
      all.forEach(r => (r[t] || []).forEach(x => {
        const k = t + '|' + (t === 'package_items' ? x.package_id + x.item_id : t === 'package_fees' ? x.fid : t === 'shipments' ? x.package_id : x.id);
        if (seen[k]) return; seen[k] = 1; rows[t].push(x);
      }));
    });
    const db = fromRows(rows, '');
    db.pub = true; db.users = []; db.me = '';
    return db;
  }

  /* nama customer disamarkan: huruf awal tampil, sisanya bintang */
  function maskName(n) {
    return String(n || '').trim().split(/\s+/).filter(Boolean).map(w => {
      const a = Array.from(w); if (a.length <= 1) return a[0] + '*';
      const keep = a.length <= 3 ? 1 : 2; return a.slice(0, keep).join('') + '*'.repeat(Math.max(2, a.length - keep));
    }).join(' ') || 'Customer';
  }
  /* halaman testimoni publik: data dari /api/testimoni (nama sudah disamarkan server) */
  function fromTestimoni(T) {
    const db = fromRows({ me: null, settings: [{ rate: 2300 }] }, '');
    db.pub = true; db.users = []; db.me = '';
    db.reviews = ((T && T.reviews) || []).map(r => ({ id: r.id, orderId: '', customerId: '', pubName: S(r.name), rating: N0(r.rating), text: S(r.text),
      photos: (r.photos || []).map(id => '/api/photo/' + id), date: D(r.date), status: 'shown', created: S(r.created) }));
    return db;
  }

  /* ---------- db aplikasi -> baris ---------- */
  function toRows(db) {
    const R = {}; TABLES.forEach(t => { R[t.t] = []; });
    const P = (t, r) => R[t].push(r);
    const s = db.settings || {};
    P('settings', { id: 1, rate: N0(s.rate), fee_pct: N0(s.feePct), rate_kg: N0(s.rateKg), rate_100: N0(s.rate100), vol_div: N0(s.volDiv) || 6000,
      vol_rate_kg: N0(s.volRateKg), vol_rate_100: N0(s.volRate100), vol_rate_l: N0(s.volRateL), pack_opts: s.packOpts || [], pay_info: S(s.pay), wa_order: S(s.waOrder) });
    (db.users || []).forEach(u => P('profiles', { id: u.id, name: S(u.name), phone: S(u.phone), role: u.role, active: !!u.active }));
    Object.keys(db.perms || {}).forEach(role => Object.keys(db.perms[role]).forEach(m => P('role_perms', { role, module: m, level: N0(db.perms[role][m]) })));
    (db.customers || []).forEach(c => { if (c.stub) return;
      P('customers', { id: c.id, name: S(c.name), wa: S(c.wa), city: S(c.city), address: S(c.address), note: S(c.note),
        social_type: c.social && c.social.handle ? c.social.type : null, social_handle: c.social && c.social.handle ? c.social.handle : null,
        archived: !!c.archived, created_at: c.created || undefined, track_token: c.token || null }); });
    (db.orders || []).forEach(o => {
      const tt = o.type === 'titip';
      const row = { id: o.id, customer_id: o.customerId, type: tt ? 'titip' : 'beli', platform: S(o.platform), date: D(o.date), rate: N0(o.rate), fee_pct: N0(o.feePct),
        rate_kg: (tt || o.wmode === 'order') ? N0(o.rateKg) : null, rate_100: (tt || o.wmode === 'order') ? N0(o.rate100) : null,
        weigh_mode: (o.noWeight && !tt) ? 'none' : (o.wmode === 'order' ? (o.wbatch ? 'batch' : 'order') : 'item'), weigh_g: (o.wmode === 'order' && !o.wbatch && +o.weighG > 0) ? Math.round(+o.weighG) : null, weigh_at: (o.wmode === 'order' && !o.wbatch && +o.weighG > 0 && o.weighAt) ? o.weighAt : null, vol_div: N0(o.volDiv) || 6000,
        vol_rate_kg: N0(o.volRateKg), vol_rate_100: N0(o.volRate100), vol_rate_l: N0(o.volRateL), bill_goods: o.billGoods === true, cap: o.cap !== false, extra: N0(o.extra), note: S(o.note), cancelled: !!o.cancelled };
      if (o.token) row.track_token = o.token;
      P('orders', row);
      (o.items || []).forEach((i, n) => P('order_items', { id: i.id, order_id: o.id, name: S(i.name), variant: S(i.variant), link: S(i.link), ref: S(i.ref),
        qty: N0(i.qty) || 1, rmb: N0(i.rmb), price_cur: i.cur === 'IDR' ? 'IDR' : 'CNY', grams: N(i.grams), actual: N(i.actual), bought_on: D(i.boughtOn), status: i.status || 'pending', recv: N0(i.recv),
        cond: S(i.cond), vol: !!i.vol, dl: N(i.dl), dw: N(i.dw), dh: N(i.dh), pos: n }));
      (o.history || []).forEach(h => P('order_history', { order_id: o.id, at: h.t, text: S(h.text) }));
    });
    (db.payments || []).forEach(p => P('payments', { id: p.id, order_id: p.orderId, date: D(p.date), type: p.type, amount: N0(p.amount), method: S(p.method), note: S(p.note) }));
    (db.packages || []).forEach(k => {
      P('packages', { id: k.id, customer_id: k.customerId, grams: N0(k.grams), note: S(k.note), status: k.status, history: k.history || [] });
      (k.items || []).forEach(x => P('package_items', { package_id: k.id, order_id: x.orderId, item_id: x.itemId, qty: N0(x.qty), grams: N0(x.g) }));
      (k.fees || []).forEach(f => P('package_fees', { fid: f.id, package_id: k.id, order_id: f.orderId, label: S(f.label), amount: N0(f.amount) }));
      const h = k.ship; if (h && !h.stub) P('shipments', { package_id: k.id, status: h.status, method: h.method, courier: S(h.courier), checkout_url: S(h.checkoutUrl), tracking: S(h.tracking),
        cost: N0(h.cost), ship_date: D(h.shipDate), arrive_date: D(h.arriveDate), notes: S(h.notes), history: h.history || [], deliv: h.deliv || 'courier', pickup: S(h.pickup) });
    });
    (db.ledger || []).forEach(l => P('ledger', { id: l.id, date: D(l.date), dir: l.kind, category: l.cat, amount: N0(l.amount), note: S(l.note) }));
    (db.reviews || []).forEach(r => P('reviews', { id: r.id, status: r.status }));
    (db.log || []).forEach(l => P('activity_log', { at: l.t, action: S(l.text), entity: l.orderId ? 'order' : null, entity_id: l.orderId || null, actor_name: S(l.by) }));
    return R;
  }

  const keyOf = (tb, r) => tb.k.map(c => String(r[c])).join('\u0001');
  const sig = r => JSON.stringify(Object.keys(r).sort().map(c => [c, r[c]]));

  /* selisih dua snapshot baris -> daftar operasi berurutan */
  function diff(prev, next) {
    const ops = [];
    const per = {};
    TABLES.forEach(tb => {
      const a = new Map((prev[tb.t] || []).map(r => [keyOf(tb, r), r])), b = new Map((next[tb.t] || []).map(r => [keyOf(tb, r), r]));
      const o = { t: tb.t, ins: [], upd: [], del: [] };
      b.forEach((r, k) => {
        const old = a.get(k);
        if (!old) { if (!tb.noIns) o.ins.push(r); return; }
        if (tb.append) return;
        if (sig(old) === sig(r)) return;
        const set = {}; Object.keys(r).forEach(c => { if (tb.k.indexOf(c) >= 0) return; if ((tb.noUpd || []).indexOf(c) >= 0) return; if (tb.only && tb.only.indexOf(c) < 0) return; if (JSON.stringify(old[c]) !== JSON.stringify(r[c])) set[c] = r[c]; });
        if (Object.keys(set).length) { const key = {}; tb.k.forEach(c => { key[c] = r[c]; }); o.upd.push({ key, set }); }
      });
      if (!tb.append && !tb.noDel) a.forEach((r, k) => { if (!b.has(k)) { const key = {}; tb.k.forEach(c => { key[c] = r[c]; }); o.del.push(key); } });
      per[tb.t] = o;
    });
    TABLES.forEach(tb => { const o = per[tb.t]; if (o.ins.length || o.upd.length) ops.push({ t: tb.t, ins: o.ins, upd: o.upd, del: [] }); });
    TABLES.slice().reverse().forEach(tb => { const o = per[tb.t]; if (o.del.length) ops.push({ t: tb.t, ins: [], upd: [], del: o.del }); });
    return ops;
  }

  return { fromRows, fromTracking, fromTrackingMulti, fromTestimoni, maskName, toRows, diff, TABLES, MODS };
});
