import { SlimeId } from '../data/slimes';

export type LeaderboardId = 'world_boss' | 'biweekly_event' | 'tower_season';
export type LeaderboardTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface LeaderboardEntry {
  uid: string;
  nickname: string;
  slimeId: SlimeId;
  score: number;
  isPlayer: boolean;
  rank: number;
}

export interface LeaderboardReward {
  tierLabel: string;
  titleName?: string;
  gems: number;
  reforgeStones: number;
  traitPoints: number;
}

export interface LeaderboardBoardMeta {
  id: LeaderboardId;
  name: string;
  cycleLabel: string;
  unitLabel: string;
}

export const LEADERBOARD_META: Record<LeaderboardId, LeaderboardBoardMeta> = {
  world_boss: {
    id: 'world_boss',
    name: '世界 Boss 讨伐榜',
    cycleLabel: '每周结算',
    unitLabel: '积分',
  },
  biweekly_event: {
    id: 'biweekly_event',
    name: '主题活动积分榜',
    cycleLabel: '14 天结算',
    unitLabel: '活动分',
  },
  tower_season: {
    id: 'tower_season',
    name: '无尽魔塔赛季榜',
    cycleLabel: '14 天结算',
    unitLabel: '层',
  },
};

export const LEADERBOARD_TIER_LABELS: Record<LeaderboardTier, string> = {
  bronze: '青铜组',
  silver: '白银组',
  gold: '黄金组',
  platinum: '铂金组',
  diamond: '钻石组',
};

const TIER_ORDER: LeaderboardTier[] = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];

const AI_PREFIXES = ['果冻', '星界', '熔岩', '翠叶', '霜雪', '暗影', '雷霆', '樱花', '秘银', '赤炎'];
const AI_SUFFIXES = ['史莱姆', '冒险家', '游侠', '法师', '骑士', '领主', '学者', '猎手', '勇者', '守护者'];
const AI_SLIMES: SlimeId[] = ['emerald', 'frost', 'flame', 'sprout', 'shadow', 'mech', 'sakura', 'captain'];

function seededRandom(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * 防滚雪球榜单结算奖励：第 1 名与前 20 名核心养成差距控制在 1.5x 以内
 */
export function getLeaderboardRewardByRank(rank: number, boardId: LeaderboardId): LeaderboardReward {
  const boardName = LEADERBOARD_META[boardId].name;
  if (rank === 1) {
    return {
      tierLabel: '第 1 名',
      titleName: `${boardName}·冠军`,
      gems: 600,
      reforgeStones: 8,
      traitPoints: 90,
    };
  }
  if (rank <= 3) {
    return {
      tierLabel: '前 3 名',
      titleName: `${boardName}·荣耀三甲`,
      gems: 500,
      reforgeStones: 6,
      traitPoints: 75,
    };
  }
  if (rank <= 10) {
    return {
      tierLabel: '前 10 名',
      titleName: `${boardName}·精英`,
      gems: 420,
      reforgeStones: 5,
      traitPoints: 65,
    };
  }
  if (rank <= 20) {
    return {
      tierLabel: '前 20 名',
      gems: 380,
      reforgeStones: 5,
      traitPoints: 60,
    };
  }
  return {
    tierLabel: '参与奖',
    gems: 300,
    reforgeStones: 4,
    traitPoints: 50,
  };
}

export interface LeaderboardAdapter {
  getGroupBoard(params: {
    boardId: LeaderboardId;
    periodId: number;
    tier: LeaderboardTier;
    playerNickname: string;
    playerSlimeId: SlimeId;
    playerScore: number;
  }): LeaderboardEntry[];
}

/**
 * 单机/测试期拟真 50 人小组赛适配器（确定性种子，零后端依赖）
 */
export class SimulatedLeaderboardAdapter implements LeaderboardAdapter {
  public getGroupBoard(params: {
    boardId: LeaderboardId;
    periodId: number;
    tier: LeaderboardTier;
    playerNickname: string;
    playerSlimeId: SlimeId;
    playerScore: number;
  }): LeaderboardEntry[] {
    const tierIdx = Math.max(0, TIER_ORDER.indexOf(params.tier));
    const boardOffset = params.boardId === 'world_boss' ? 17 : params.boardId === 'biweekly_event' ? 53 : 97;
    const rng = seededRandom((params.periodId + 1) * 997 + boardOffset * 31 + tierIdx * 13);

    const baseScale =
      params.boardId === 'tower_season'
        ? 12 + tierIdx * 18
        : params.boardId === 'biweekly_event'
          ? 240 + tierIdx * 280
          : 5 + tierIdx * 6;

    const entries: Omit<LeaderboardEntry, 'rank'>[] = [];
    for (let i = 0; i < 49; i++) {
      const p = AI_PREFIXES[Math.floor(rng() * AI_PREFIXES.length)];
      const s = AI_SUFFIXES[Math.floor(rng() * AI_SUFFIXES.length)];
      const slimeId = AI_SLIMES[Math.floor(rng() * AI_SLIMES.length)];
      // 幂律分布：头部略高，中段密集，提供温和追赶感
      const spread = Math.pow(rng(), 1.65);
      const score = Math.max(1, Math.round(baseScale * (0.25 + spread * 2.1)));
      entries.push({
        uid: `ai_${params.boardId}_${params.periodId}_${i}`,
        nickname: `${p}${s}#${100 + i}`,
        slimeId,
        score,
        isPlayer: false,
      });
    }

    entries.push({
      uid: 'player_self',
      nickname: params.playerNickname,
      slimeId: params.playerSlimeId,
      score: Math.max(0, Math.floor(params.playerScore)),
      isPlayer: true,
    });

    entries.sort((a, b) => b.score - a.score || (a.isPlayer ? -1 : b.isPlayer ? 1 : a.uid.localeCompare(b.uid)));
    return entries.map((e, idx) => ({ ...e, rank: idx + 1 }));
  }
}

export interface HttpLeaderboardAdapterOptions {
  fetchBoardUrl: string;
  submitScoreUrl: string;
  fetchImpl?: typeof fetch;
}

/**
 * 线上 HTTP 异步榜单适配器占位实现（与现有 HttpPaymentAdapter 风格一致）
 */
export class HttpLeaderboardAdapter {
  private readonly options: HttpLeaderboardAdapterOptions;

  constructor(options: HttpLeaderboardAdapterOptions) {
    this.options = options;
  }

  public async submitScore(payload: {
    boardId: LeaderboardId;
    periodId: number;
    uid: string;
    nickname: string;
    slimeId: SlimeId;
    score: number;
  }): Promise<boolean> {
    const fetchFn = this.options.fetchImpl ?? globalThis.fetch;
    if (typeof fetchFn !== 'function') return false;
    try {
      const res = await fetchFn(this.options.submitScoreUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export interface LeaderboardSaveData {
  nickname: string;
  tiers: Record<LeaderboardId, LeaderboardTier>;
  claimedPeriods: Partial<Record<LeaderboardId, number>>;
  unlockedTitles: string[];
}

export class LeaderboardSystem {
  public nickname = '史莱姆勇者';
  public tiers: Record<LeaderboardId, LeaderboardTier> = {
    world_boss: 'bronze',
    biweekly_event: 'bronze',
    tower_season: 'bronze',
  };
  public claimedPeriods: Partial<Record<LeaderboardId, number>> = {};
  public unlockedTitles: string[] = [];

  private readonly adapter: LeaderboardAdapter;

  constructor(saved?: LeaderboardSaveData | null, adapter?: LeaderboardAdapter) {
    this.adapter = adapter ?? new SimulatedLeaderboardAdapter();
    if (saved) {
      if (saved.nickname) this.nickname = saved.nickname;
      if (saved.tiers) {
        this.tiers = {
          world_boss: saved.tiers.world_boss ?? 'bronze',
          biweekly_event: saved.tiers.biweekly_event ?? 'bronze',
          tower_season: saved.tiers.tower_season ?? 'bronze',
        };
      }
      this.claimedPeriods = { ...(saved.claimedPeriods ?? {}) };
      this.unlockedTitles = Array.isArray(saved.unlockedTitles) ? [...saved.unlockedTitles] : [];
    }
  }

  public exportSave(): LeaderboardSaveData {
    return {
      nickname: this.nickname,
      tiers: { ...this.tiers },
      claimedPeriods: { ...this.claimedPeriods },
      unlockedTitles: [...this.unlockedTitles],
    };
  }

  public getBoardView(
    boardId: LeaderboardId,
    periodId: number,
    playerSlimeId: SlimeId,
    playerScore: number
  ): {
    meta: LeaderboardBoardMeta;
    tier: LeaderboardTier;
    tierLabel: string;
    entries: LeaderboardEntry[];
    playerEntry: LeaderboardEntry;
    previewReward: LeaderboardReward;
    claimedThisPeriod: boolean;
  } {
    const tier = this.tiers[boardId];
    const entries = this.adapter.getGroupBoard({
      boardId,
      periodId,
      tier,
      playerNickname: this.nickname,
      playerSlimeId,
      playerScore,
    });
    const playerEntry = entries.find((e) => e.isPlayer) ?? entries[entries.length - 1];
    return {
      meta: LEADERBOARD_META[boardId],
      tier,
      tierLabel: LEADERBOARD_TIER_LABELS[tier],
      entries,
      playerEntry,
      previewReward: getLeaderboardRewardByRank(playerEntry.rank, boardId),
      claimedThisPeriod: this.claimedPeriods[boardId] === periodId,
    };
  }

  /**
   * 领取当前周期榜单结算奖励（每个周期限领 1 次；前 10 名自动晋级下一段位）
   */
  public claimPeriodReward(
    boardId: LeaderboardId,
    periodId: number,
    playerSlimeId: SlimeId,
    playerScore: number
  ): { ok: boolean; reason?: string; rank: number; reward?: LeaderboardReward; promotedTo?: LeaderboardTier } {
    if (this.claimedPeriods[boardId] === periodId) {
      return { ok: false, reason: '本期榜单奖励已领取', rank: 0 };
    }
    const view = this.getBoardView(boardId, periodId, playerSlimeId, playerScore);
    this.claimedPeriods[boardId] = periodId;

    const reward = view.previewReward;
    if (reward.titleName && !this.unlockedTitles.includes(reward.titleName)) {
      this.unlockedTitles.push(reward.titleName);
    }

    let promotedTo: LeaderboardTier | undefined;
    if (view.playerEntry.rank <= 10) {
      const idx = TIER_ORDER.indexOf(this.tiers[boardId]);
      if (idx >= 0 && idx < TIER_ORDER.length - 1) {
        promotedTo = TIER_ORDER[idx + 1];
        this.tiers[boardId] = promotedTo;
      }
    }

    return { ok: true, rank: view.playerEntry.rank, reward, promotedTo };
  }
}
