import { adminClient } from './supa';

export const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
export const VAR_MAX = 40;

/* tingkat izin modul "orders" milik pengguna (0 tutup, 1 lihat, 2 ubah) */
export async function ordersLevel(profile) {
  if (!profile || !profile.active) return 0;
  const { data } = await adminClient().from('role_perms').select('level').eq('role', profile.role).eq('module', 'orders').maybeSingle();
  return data ? data.level : 0;
}

/* Apakah SQL 13 (variasi, Trend/Promo/Recommended) sudah dijalankan? Hasil "ya" diingat; hasil "belum" dicek ulang setiap kali. */
let v13 = false;
export async function hasV13(a) {
  if (v13) return true;
  const [x, y] = await Promise.all([
    a.from('catalog_items').select('trend,promo,rec,var_label').limit(1),
    a.from('catalog_variants').select('id').limit(1),
  ]);
  v13 = !x.error && !y.error;
  return v13;
}

export const ITEM_COLS = 'id,folder_id,name,variant,description,price,in_stock,active,photo_v,created_at';
export const ITEM_COLS13 = ITEM_COLS + ',trend,promo,rec,var_label';
export const VAR_COLS = 'id,item_id,name,price,in_stock,pos,photo_v';

export function mapCatalog(folders, items, admin, variants) {
  const byItem = new Map();
  (variants || []).forEach(v => {
    if (!byItem.has(v.item_id)) byItem.set(v.item_id, []);
    byItem.get(v.item_id).push(v);
  });
  return {
    folders: (folders || []).map(f => ({ id: f.id, name: f.name, parent: f.parent_id || '' })),
    items: (items || []).map(i => {
      const o = { id: i.id, folderId: i.folder_id || '', name: i.name, variant: i.variant, desc: i.description, price: Number(i.price), stock: !!i.in_stock, active: !!i.active, pv: i.photo_v ? Number(i.photo_v) : 0, created: i.created_at || '', trend: !!i.trend, promo: !!i.promo, rec: !!i.rec, vlabel: i.var_label || '' };
      o.vars = (byItem.get(i.id) || []).sort((p, q) => (p.pos - q.pos) || (p.id < q.id ? -1 : 1)).map(v => ({ id: v.id, name: v.name, price: v.price == null ? null : Number(v.price), stock: !!v.in_stock, pv: v.photo_v ? Number(v.photo_v) : 0 }));
      if (admin) o.link = i.link;
      return o;
    }),
  };
}
