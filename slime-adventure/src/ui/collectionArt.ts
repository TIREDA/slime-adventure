import { ARMOR_CATALOG, companionArt, PoolType, WEAPON_CATALOG } from '../data/catalog';

const equipmentArt = new Set([...WEAPON_CATALOG, ...ARMOR_CATALOG].map(item => item.id));

export function collectionArt(pool: PoolType, id: string): string {
  if (pool === 'equip' && equipmentArt.has(id)) return `/assets/icons/equip-${id}.png`;
  const baseId = id.replace(/_t2$/, '');
  if (pool === 'companion') return companionArt(id);
  return `/assets/icons/${pool}-${baseId}.png`;
}
