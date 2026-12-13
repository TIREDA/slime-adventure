import { ARMOR_CATALOG, companionArt, PoolType, WEAPON_CATALOG } from '../data/catalog';

const equipmentArt = new Set([...WEAPON_CATALOG, ...ARMOR_CATALOG].map(item => item.id));

export function collectionArt(pool: PoolType, id: string): string {
  if (pool === 'equip' && equipmentArt.has(id)) return `/assets/icons/equip-${id}.png`;
  const baseId = id.replace(/_t2$/, '');
  if (pool === 'companion') {
    // 两只同名蝌蚪按战斗形象区分无足幼体和有足斥候。
    if (baseId === 'tadpole' || baseId === 'tadpole_scout') return `/assets/comp-${baseId}.png`;
    return companionArt(id);
  }
  return `/assets/icons/${pool}-${baseId}.png`;
}
