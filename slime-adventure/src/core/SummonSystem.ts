import { GACHA_COST_11, GACHA_COST_35, PoolType } from '../data/catalog';
import { getPoolWishlistCandidates } from './CollectionSystem';
import { SummonMetaSaveData, SummonPoolMetaSave } from './SaveProtocol';

export const SUMMON_PITY_LEGEND = 100;
export const SUMMON_PITY_MYTHIC = 300;
export const SUMMON_WISHLIST_UNLOCK_LEVEL = 5;
export const GACHA_COST_1 = 50;

function createDefaultPoolMeta(): SummonPoolMetaSave {
  return {
    pityLegend: 0,
    pityMythic: 0,
    wishlistItemId: null,
    lastFreePullDay: null,
  };
}

export class SummonSystem {
  public fastMode = false;
  public tickets: Record<PoolType, number> = {
    equip: 0,
    skill: 0,
    companion: 0,
  };
  public pools: Record<PoolType, SummonPoolMetaSave> = {
    equip: createDefaultPoolMeta(),
    skill: createDefaultPoolMeta(),
    companion: createDefaultPoolMeta(),
  };

  constructor(saved?: SummonMetaSaveData | null) {
    if (saved) {
      this.fastMode = Boolean(saved.fastMode);
      if (saved.tickets) {
        this.tickets = {
          equip: Math.max(0, Math.floor(saved.tickets.equip || 0)),
          skill: Math.max(0, Math.floor(saved.tickets.skill || 0)),
          companion: Math.max(0, Math.floor(saved.tickets.companion || 0)),
        };
      }
      if (saved.pools) {
        for (const p of ['equip', 'skill', 'companion'] as const) {
          const src = saved.pools[p];
          if (src) {
            this.pools[p] = {
              pityLegend: Math.max(0, Math.floor(src.pityLegend || 0)),
              pityMythic: Math.max(0, Math.floor(src.pityMythic || 0)),
              wishlistItemId: src.wishlistItemId ?? null,
              lastFreePullDay: src.lastFreePullDay ?? null,
            };
          }
        }
      }
    }
  }

  public exportSave(): SummonMetaSaveData {
    return {
      fastMode: this.fastMode,
      tickets: { ...this.tickets },
      pools: {
        equip: { ...this.pools.equip },
        skill: { ...this.pools.skill },
        companion: { ...this.pools.companion },
      },
    };
  }

  public getPoolMeta(pool: PoolType): SummonPoolMetaSave {
    return this.pools[pool];
  }

  public toggleFastMode(): boolean {
    this.fastMode = !this.fastMode;
    return this.fastMode;
  }

  public addTickets(pool: PoolType, count: number): number {
    const added = Math.max(0, Math.floor(count));
    this.tickets[pool] += added;
    return this.tickets[pool];
  }

  public getBaseGemCost(pulls: 1 | 11 | 35): number {
    if (pulls === 1) return GACHA_COST_1;
    return pulls === 11 ? GACHA_COST_11 : GACHA_COST_35;
  }

  /**
   * 召唤券优先抵扣：每张券抵扣 1 抽，剩余抽数按对应档位单抽折算扣钻
   */
  public calculatePullCost(pool: PoolType, pulls: 1 | 11 | 35): { usedTickets: number; gemCost: number } {
    const available = this.tickets[pool];
    const usedTickets = Math.min(available, pulls);
    if (usedTickets >= pulls) {
      return { usedTickets: pulls, gemCost: 0 };
    }
    const baseCost = this.getBaseGemCost(pulls);
    const gemCost = usedTickets === 0 ? baseCost : Math.ceil((baseCost * (pulls - usedTickets)) / pulls);
    return { usedTickets, gemCost };
  }

  public consumeTickets(pool: PoolType, count: number): void {
    this.tickets[pool] = Math.max(0, this.tickets[pool] - Math.max(0, Math.floor(count)));
  }

  public updatePity(pool: PoolType, pityLegend: number, pityMythic: number): void {
    this.pools[pool].pityLegend = Math.max(0, Math.floor(pityLegend));
    this.pools[pool].pityMythic = Math.max(0, Math.floor(pityMythic));
  }

  public setWishlist(pool: PoolType, itemId: string | null, poolLevel: number): { ok: boolean; msg: string } {
    if (poolLevel < SUMMON_WISHLIST_UNLOCK_LEVEL) {
      return { ok: false, msg: `卡池达到 Lv.${SUMMON_WISHLIST_UNLOCK_LEVEL} 解锁心愿单` };
    }
    if (itemId === null) {
      this.pools[pool].wishlistItemId = null;
      return { ok: true, msg: '已清空心愿单目标' };
    }
    const valid = getPoolWishlistCandidates(pool).find((c) => c.id === itemId);
    if (!valid) {
      return { ok: false, msg: '仅支持选择传说及以上品质目标' };
    }
    this.pools[pool].wishlistItemId = valid.id;
    return { ok: true, msg: `心愿单已设为【${valid.name}】（出货权重 ×2）` };
  }

  public canClaimDailyFreePull(pool: PoolType, dayKey: string): boolean {
    return this.pools[pool].lastFreePullDay !== dayKey;
  }

  public markDailyFreePullUsed(pool: PoolType, dayKey: string): void {
    this.pools[pool].lastFreePullDay = dayKey;
  }
}
