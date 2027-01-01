import { adminClient } from './supa';

export const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;

/* tingkat izin modul "orders" milik pengguna (0 tutup, 1 lihat, 2 ubah) */
export async function ordersLevel(profile) {
  if (!profile || !profile.active) return 0;
  const { data } = await adminClient().from('role_perms').select('level').eq('role', profile.role).eq('module', 'orders').maybeSingle();
  return data ? data.level : 0;
}

export function mapCatalog(folders, items, admin) {
  return {
    folders: (folders || []).map(f => ({ id: f.id, name: f.name, parent: f.parent_id || '' })),
    items: (items || []).map(i => {
      const o = { id: i.id, folderId: i.folder_id || '', name: i.name, variant: i.variant, desc: i.description, price: Number(i.price), stock: !!i.in_stock, active: !!i.active, pv: i.photo_v ? Number(i.photo_v) : 0, created: i.created_at || '' };
      if (admin) o.link = i.link;
      return o;
    }),
  };
}
