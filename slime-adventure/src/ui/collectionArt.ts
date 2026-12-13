import { companionArt, PoolType } from '../data/catalog';

export function collectionArt(pool: PoolType, id: string): string {
  const baseId = id.replace(/_t2$/, '');
  if (pool === 'companion') return companionArt(id);
  return `/assets/icons/${pool}-${baseId}.png`;
}
