import { COMPANION_CATALOG, PoolType } from '../data/catalog';

export function collectionArt(pool: PoolType, id: string): string {
  if (pool === 'companion') {
    return COMPANION_CATALOG.find(comp => comp.id === id)?.spriteAsset ?? `/assets/icons/comp-${id}.png`;
  }
  return `/assets/icons/${pool}-${id}.png`;
}
