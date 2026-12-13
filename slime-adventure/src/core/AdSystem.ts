export type AdPlacementId =
  | 'blessing_refill'
  | 'offline_double'
  | 'dungeon_extra_key'
  | 'summon_free_pull'
  | 'shop_daily_gems';

export interface AdPlacementDef {
  id: AdPlacementId;
  name: string;
  desc: string;
  dailyLimit: number;
}

export const AD_PLACEMENTS: Record<AdPlacementId, AdPlacementDef> = {
  blessing_refill: {
    id: 'blessing_refill',
    name: '三大祝福续杯',
    desc: '激活全部三大祝福 +30 分钟',
    dailyLimit: 6,
  },
  offline_double: {
    id: 'offline_double',
    name: '离线收益翻倍',
    desc: '额外补发本次离线挂机 100% 金币',
    dailyLimit: 2,
  },
  dungeon_extra_key: {
    id: 'dungeon_extra_key',
    name: '副本额外钥匙',
    desc: '指定日常副本钥匙 +1',
    dailyLimit: 2,
  },
  summon_free_pull: {
    id: 'summon_free_pull',
    name: '免费召唤单抽',
    desc: '指定卡池额外免费抽卡 1 次',
    dailyLimit: 3,
  },
  shop_daily_gems: {
    id: 'shop_daily_gems',
    name: '免费钻石补给',
    desc: '每日 3 档递进领取 100 / 150 / 200 钻',
    dailyLimit: 3,
  },
};

export const AD_DAILY_GEM_TIERS = [100, 150, 200] as const;

export interface AdWatchResult {
  status: 'completed' | 'skipped' | 'failed';
  placement: AdPlacementId;
  reason?: string;
}

export interface AdAdapter {
  showRewardedAd(placement: AdPlacementId): Promise<AdWatchResult>;
}

/**
 * 测试期模拟激励视频适配器（上线期无缝替换为微信/抖音小游戏 RewardedVideoAd）
 */
export class MockAdAdapter implements AdAdapter {
  private outcome: 'completed' | 'skipped';

  constructor(outcome: 'completed' | 'skipped' = 'completed') {
    this.outcome = outcome;
  }

  public async showRewardedAd(placement: AdPlacementId): Promise<AdWatchResult> {
    if (this.outcome === 'skipped') {
      return { status: 'skipped', placement, reason: '未看完激励视频' };
    }
    return { status: 'completed', placement };
  }
}

export interface AdSaveData {
  lastResetDayKey: string;
  dailyCounts: Partial<Record<AdPlacementId, number>>;
  totalCompleted: number;
  totalAdFreeClaims: number;
}

export class AdSystem {
  public lastResetDayKey: string;
  public dailyCounts: Record<AdPlacementId, number> = {
    blessing_refill: 0,
    offline_double: 0,
    dungeon_extra_key: 0,
    summon_free_pull: 0,
    shop_daily_gems: 0,
  };
  public totalCompleted = 0;
  public totalAdFreeClaims = 0;

  constructor(saved?: AdSaveData | null, initialDayKey = '1970-01-01') {
    this.lastResetDayKey = saved?.lastResetDayKey || initialDayKey;
    if (saved?.dailyCounts) {
      for (const key of Object.keys(this.dailyCounts) as AdPlacementId[]) {
        this.dailyCounts[key] = Math.max(0, Math.floor(saved.dailyCounts[key] ?? 0));
      }
    }
    this.totalCompleted = Math.max(0, Math.floor(saved?.totalCompleted ?? 0));
    this.totalAdFreeClaims = Math.max(0, Math.floor(saved?.totalAdFreeClaims ?? 0));
  }

  public exportSave(): AdSaveData {
    return {
      lastResetDayKey: this.lastResetDayKey,
      dailyCounts: { ...this.dailyCounts },
      totalCompleted: this.totalCompleted,
      totalAdFreeClaims: this.totalAdFreeClaims,
    };
  }

  public syncDay(dayKey: string): boolean {
    if (this.lastResetDayKey === dayKey) return false;
    this.lastResetDayKey = dayKey;
    for (const key of Object.keys(this.dailyCounts) as AdPlacementId[]) {
      this.dailyCounts[key] = 0;
    }
    return true;
  }

  public getUsedCount(placement: AdPlacementId, dayKey: string): number {
    this.syncDay(dayKey);
    return this.dailyCounts[placement] ?? 0;
  }

  public getRemaining(placement: AdPlacementId, dayKey: string): number {
    const def = AD_PLACEMENTS[placement];
    return Math.max(0, def.dailyLimit - this.getUsedCount(placement, dayKey));
  }

  public canClaim(placement: AdPlacementId, dayKey: string): { ok: boolean; remaining: number; reason?: string } {
    const remaining = this.getRemaining(placement, dayKey);
    if (remaining <= 0) {
      return { ok: false, remaining: 0, reason: `${AD_PLACEMENTS[placement].name}今日次数已用尽` };
    }
    return { ok: true, remaining };
  }

  public getNextDailyGemReward(dayKey: string): number {
    const used = this.getUsedCount('shop_daily_gems', dayKey);
    if (used >= AD_DAILY_GEM_TIERS.length) return 0;
    return AD_DAILY_GEM_TIERS[used];
  }

  /**
   * 消耗一次触点资格：若玩家已激活全免广特权（方案 A），直接跳过广告播放发奖
   */
  public async consumePlacement(
    placement: AdPlacementId,
    dayKey: string,
    isAdFree: boolean,
    adapter: AdAdapter
  ): Promise<{ ok: boolean; bypassedAd: boolean; usedIndex: number; reason?: string }> {
    const check = this.canClaim(placement, dayKey);
    if (!check.ok) {
      return { ok: false, bypassedAd: false, usedIndex: -1, reason: check.reason };
    }

    if (isAdFree) {
      const usedIndex = this.dailyCounts[placement];
      this.dailyCounts[placement] = usedIndex + 1;
      this.totalAdFreeClaims += 1;
      return { ok: true, bypassedAd: true, usedIndex };
    }

    const res = await adapter.showRewardedAd(placement);
    if (res.status !== 'completed') {
      return { ok: false, bypassedAd: false, usedIndex: -1, reason: res.reason ?? '未完成激励视频' };
    }

    const usedIndex = this.dailyCounts[placement];
    this.dailyCounts[placement] = usedIndex + 1;
    this.totalCompleted += 1;
    return { ok: true, bypassedAd: false, usedIndex };
  }
}
