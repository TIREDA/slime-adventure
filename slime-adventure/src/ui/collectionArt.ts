import { COMPANION_CATALOG, PoolType } from '../data/catalog';

export function collectionArt(pool: PoolType, id: string): string {
  const baseId = id.replace(/_t2$/, '');
  if (pool === 'companion') {
    return (
      COMPANION_CATALOG.find(comp => comp.id === id)?.spriteAsset ??
      COMPANION_CATALOG.find(comp => comp.id === baseId)?.spriteAsset ??
      `/assets/icons/comp-${baseId}.png`
    );
  }
  return `/assets/icons/${pool}-${baseId}.png`;
}
