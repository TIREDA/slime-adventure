import { BigNumber, BigNumberJSON } from './BigNumber';
import {
  ACHIEVEMENT_CHAINS,
  AchievementCategory,
  AchievementChainDef,
  AchievementMetricKey,
  AchievementReward,
  HONOR_RANKS,
  HonorRankDef,
  SINGLE_ACHIEVEMENTS,
  SingleAchievementDef,
  TITLE_CATALOG,
  TOTAL_POSSIBLE_POINTS,
  TitleDef,
  formatAchievementNumber,
  formatStageNumber,
  formatTierTarget,
} from '../data/achievements';

export type CounterMetricKey =
  | 'kills'
  | 'bossKills'
  | 'gachaPulls'
  | 'enhanceActions'
  | 'reforgeCount'
  | 'ancientCount'
  | 'traitRerolls'
  | 'dungeonClears'
  | 'doubleGoldPulls'
  | 'fakeoutCount'
  | 'synergyProcs'
  | 'clutchBossKills'
  | 'eventActions'
  | 'slimeUltCasts';

export type DerivedMetrics = Partial<Record<Exclude<AchievementMetricKey, CounterMetricKey | 'maxSingleHit' | 'maxCombatPower'>, number>> & {
  currentCombatPower?: BigNumber;
};

export interface AchievementCounters {
  kills: number;
  bossKills: number;
  gachaPulls: number;
  enhanceActions: number;
  reforgeCount: number;
  ancientCount: number;
  traitRerolls: number;
  dungeonClears: number;
  doubleGoldPulls: number;
  fakeoutCount: number;
  synergyProcs: number;
  clutchBossKills: number;
  eventActions: number;
  slimeUltCasts: number;
  maxSingleHit: BigNumberJSON;
  maxCombatPower: BigNumberJSON;
}

export interface AchievementSaveData {
  counters: Partial<AchievementCounters>;
  unlockedTiers: Record<string, number>;
  claimedTiers: Record<string, number>;
  unlockedSingles: string[];
  claimedSingles: string[];
  claimedRanks: number[];
  equippedTitleId: string | null;
}

export interface NewlyUnlockedAchievement {
  id: string;
  name: string;
  tier?: number;
  points: number;
  isHidden?: boolean;
}

export interface AchievementChainView {
  id: string;
  category: Exclude<AchievementCategory, 'highlight'>;
  name: string;
  desc: string;
  currentTier: number;
  totalTiers: number;
  allClaimed: boolean;
  claimable: boolean;
  progressText: string;
  progressPct: number;
  points: number;
  reward: AchievementReward;
}

export interface SingleAchievementView {
  id: string;
  name: string;
  desc: string;
  hidden: boolean;
  revealed: boolean;
  unlocked: boolean;
  claimed: boolean;
  claimable: boolean;
  progressText: string;
  progressPct: number;
  points: number;
  reward: AchievementReward;
}

export interface HonorRankView {
  rank: number;
  name: string;
  requiredPoints: number;
  rarity: HonorRankDef['rarity'];
  accentColor: string;
  reward: AchievementReward;
  reached: boolean;
  claimed: boolean;
  claimable: boolean;
}

export interface TitleView extends TitleDef {
  unlocked: boolean;
  equipped: boolean;
}

export interface AchievementSummaryView {
  points: number;
  totalPossiblePoints: number;
  currentRank: HonorRankDef;
  nextRank: HonorRankDef | null;
  rankProgressPct: number;
  claimableChains: number;
  claimableSingles: number;
  claimableRanks: number;
  totalClaimable: number;
  completedSteps: number;
  totalSteps: number;
  unlockedTitles: number;
  totalTitles: number;
  equippedTitle: TitleDef | null;
}

function createDefaultCounters(): AchievementCounters {
  return {
    kills: 0,
    bossKills: 0,
    gachaPulls: 0,
    enhanceActions: 0,
    reforgeCount: 0,
    ancientCount: 0,
    traitRerolls: 0,
    dungeonClears: 0,
    doubleGoldPulls: 0,
    fakeoutCount: 0,
    synergyProcs: 0,
    clutchBossKills: 0,
    eventActions: 0,
    slimeUltCasts: 0,
    maxSingleHit: BigNumber.ZERO.toJSON(),
    maxCombatPower: BigNumber.ZERO.toJSON(),
  };
}

export function mergeAchievementRewards(list: AchievementReward[]): AchievementReward {
  const out: AchievementReward = {};
  for (const r of list) {
    if (r.gems) out.gems = (out.gems ?? 0) + r.gems;
    if (r.crystals) out.crystals = (out.crystals ?? 0) + r.crystals;
    if (r.forks) out.forks = (out.forks ?? 0) + r.forks;
    if (r.traitPoints) out.traitPoints = (out.traitPoints ?? 0) + r.traitPoints;
    if (r.reforgeStones) out.reforgeStones = (out.reforgeStones ?? 0) + r.reforgeStones;
    if (r.equipTickets) out.equipTickets = (out.equipTickets ?? 0) + r.equipTickets;
    if (r.skillTickets) out.skillTickets = (out.skillTickets ?? 0) + r.skillTickets;
    if (r.companionTickets) out.companionTickets = (out.companionTickets ?? 0) + r.companionTickets;
  }
  return out;
}

export function isRewardEmpty(r: AchievementReward): boolean {
  return !(
    r.gems ||
    r.crystals ||
    r.forks ||
    r.traitPoints ||
    r.reforgeStones ||
    r.equipTickets ||
    r.skillTickets ||
    r.companionTickets
  );
}

export function formatRewardSummary(r: AchievementReward): string[] {
  const parts: string[] = [];
  if (r.gems) parts.push(`钻石 +${r.gems}`);
  if (r.crystals) parts.push(`水晶 +${r.crystals}`);
  if (r.forks) parts.push(`叉子 +${r.forks}`);
  if (r.traitPoints) parts.push(`洗练点 +${r.traitPoints}`);
  if (r.reforgeStones) parts.push(`重铸石 +${r.reforgeStones}`);
  if (r.equipTickets) parts.push(`装备券 +${r.equipTickets}`);
  if (r.skillTickets) parts.push(`技能券 +${r.skillTickets}`);
  if (r.companionTickets) parts.push(`同伴券 +${r.companionTickets}`);
  return parts;
}

const COUNTER_KEYS: ReadonlySet<string> = new Set<CounterMetricKey>([
  'kills',
  'bossKills',
  'gachaPulls',
  'enhanceActions',
  'reforgeCount',
  'ancientCount',
  'traitRerolls',
  'dungeonClears',
  'doubleGoldPulls',
  'fakeoutCount',
  'synergyProcs',
  'clutchBossKills',
  'eventActions',
  'slimeUltCasts',
]);

export class AchievementSystem {
  public counters: AchievementCounters = createDefaultCounters();
  public unlockedTiers: Record<string, number> = {};
  public claimedTiers: Record<string, number> = {};
  public unlockedSingles = new Set<string>();
  public claimedSingles = new Set<string>();
  public claimedRanks = new Set<number>();
  public equippedTitleId: string | null = null;

  private maxSingleHitBn: BigNumber = BigNumber.ZERO;
  private maxCombatPowerBn: BigNumber = BigNumber.ZERO;

  constructor(saved?: AchievementSaveData | null) {
    if (saved) {
      const defaults = createDefaultCounters();
      if (saved.counters) {
        for (const key of COUNTER_KEYS) {
          const k = key as CounterMetricKey;
          const v = Number(saved.counters[k]);
          defaults[k] = Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
        }
        if (saved.counters.maxSingleHit) {
          this.maxSingleHitBn = BigNumber.from(saved.counters.maxSingleHit);
          defaults.maxSingleHit = this.maxSingleHitBn.toJSON();
        }
        if (saved.counters.maxCombatPower) {
          this.maxCombatPowerBn = BigNumber.from(saved.counters.maxCombatPower);
          defaults.maxCombatPower = this.maxCombatPowerBn.toJSON();
        }
      }
      this.counters = defaults;

      if (saved.unlockedTiers && typeof saved.unlockedTiers === 'object') {
        for (const chain of ACHIEVEMENT_CHAINS) {
          const v = Math.floor(Number(saved.unlockedTiers[chain.id]) || 0);
          if (v > 0) this.unlockedTiers[chain.id] = Math.min(chain.tiers.length, v);
        }
      }
      if (saved.claimedTiers && typeof saved.claimedTiers === 'object') {
        for (const chain of ACHIEVEMENT_CHAINS) {
          const v = Math.floor(Number(saved.claimedTiers[chain.id]) || 0);
          if (v > 0) {
            const clamped = Math.min(chain.tiers.length, v);
            this.claimedTiers[chain.id] = clamped;
            if ((this.unlockedTiers[chain.id] ?? 0) < clamped) {
              this.unlockedTiers[chain.id] = clamped;
            }
          }
        }
      }

      const validSingleIds = new Set(SINGLE_ACHIEVEMENTS.map((s) => s.id));
      for (const id of saved.unlockedSingles ?? []) {
        if (validSingleIds.has(id)) this.unlockedSingles.add(id);
      }
      for (const id of saved.claimedSingles ?? []) {
        if (validSingleIds.has(id)) {
          this.claimedSingles.add(id);
          this.unlockedSingles.add(id);
        }
      }
      for (const r of saved.claimedRanks ?? []) {
        const rank = Math.floor(Number(r) || 0);
        if (rank >= 2 && rank <= HONOR_RANKS.length) {
          this.claimedRanks.add(rank);
        }
      }
      if (saved.equippedTitleId && this.isTitleUnlocked(saved.equippedTitleId)) {
        this.equippedTitleId = saved.equippedTitleId;
      }
    }
  }

  public exportSave(): AchievementSaveData {
    this.counters.maxSingleHit = this.maxSingleHitBn.toJSON();
    this.counters.maxCombatPower = this.maxCombatPowerBn.toJSON();
    return {
      counters: { ...this.counters },
      unlockedTiers: { ...this.unlockedTiers },
      claimedTiers: { ...this.claimedTiers },
      unlockedSingles: Array.from(this.unlockedSingles),
      claimedSingles: Array.from(this.claimedSingles),
      claimedRanks: Array.from(this.claimedRanks),
      equippedTitleId: this.equippedTitleId,
    };
  }

  public increment(key: CounterMetricKey, amount = 1): void {
    if (!Number.isFinite(amount) || amount <= 0) return;
    this.counters[key] += Math.floor(amount);
  }

  public recordSingleHit(damage: BigNumber): boolean {
    if (damage.gt(this.maxSingleHitBn)) {
      this.maxSingleHitBn = BigNumber.from(damage);
      this.counters.maxSingleHit = this.maxSingleHitBn.toJSON();
      return true;
    }
    return false;
  }

  public recordCombatPower(cp: BigNumber): boolean {
    if (cp.gt(this.maxCombatPowerBn)) {
      this.maxCombatPowerBn = BigNumber.from(cp);
      this.counters.maxCombatPower = this.maxCombatPowerBn.toJSON();
      return true;
    }
    return false;
  }

  public getMaxSingleHit(): BigNumber {
    return this.maxSingleHitBn;
  }

  public getMaxCombatPower(): BigNumber {
    return this.maxCombatPowerBn;
  }

  private getMetricNumber(metric: AchievementMetricKey, derived: DerivedMetrics): number {
    if (COUNTER_KEYS.has(metric)) {
      return this.counters[metric as CounterMetricKey];
    }
    return Math.max(0, Number(derived[metric as keyof DerivedMetrics]) || 0);
  }

  private getMetricBigNumber(metric: AchievementMetricKey): BigNumber {
    if (metric === 'maxSingleHit') return this.maxSingleHitBn;
    if (metric === 'maxCombatPower') return this.maxCombatPowerBn;
    return BigNumber.ZERO;
  }

  /**
   * 同步状态推导与累计指标，点亮所有新达成的成就阶段。
   * 老存档初始化迁移时传 silent = true，不产生弹窗事件。
   */
  public syncMetrics(derived: DerivedMetrics, silent = false): NewlyUnlockedAchievement[] {
    if (derived.currentCombatPower) {
      this.recordCombatPower(derived.currentCombatPower);
    }

    const newlyUnlocked: NewlyUnlockedAchievement[] = [];

    for (const chain of ACHIEVEMENT_CHAINS) {
      const prevUnlocked = this.unlockedTiers[chain.id] ?? 0;
      let nextUnlocked = prevUnlocked;

      for (let i = prevUnlocked; i < chain.tiers.length; i++) {
        const tier = chain.tiers[i];
        const reached = chain.isBigNumber
          ? tier.targetBn !== undefined &&
            this.getMetricBigNumber(chain.metric).gte(new BigNumber(tier.targetBn[0], tier.targetBn[1]))
          : this.getMetricNumber(chain.metric, derived) >= (tier.target ?? 0);

        if (reached) {
          nextUnlocked = i + 1;
          if (!silent) {
            newlyUnlocked.push({
              id: chain.id,
              name: `${chain.name} · 第 ${i + 1} 阶`,
              tier: i + 1,
              points: tier.points,
            });
          }
        } else {
          break;
        }
      }

      if (nextUnlocked > prevUnlocked) {
        this.unlockedTiers[chain.id] = nextUnlocked;
      }
    }

    for (const single of SINGLE_ACHIEVEMENTS) {
      if (this.unlockedSingles.has(single.id)) continue;
      const reached = single.isBigNumber
        ? single.targetBn !== undefined &&
          this.getMetricBigNumber(single.metric).gte(new BigNumber(single.targetBn[0], single.targetBn[1]))
        : this.getMetricNumber(single.metric, derived) >= (single.target ?? 1);

      if (reached) {
        this.unlockedSingles.add(single.id);
        if (!silent) {
          newlyUnlocked.push({
            id: single.id,
            name: single.name,
            points: single.points,
            isHidden: Boolean(single.hidden),
          });
        }
      }
    }

    return newlyUnlocked;
  }

  /** 当前累计成就点数（仅计已领取成就） */
  public getPoints(): number {
    let total = 0;
    for (const chain of ACHIEVEMENT_CHAINS) {
      const claimed = this.claimedTiers[chain.id] ?? 0;
      for (let i = 0; i < claimed && i < chain.tiers.length; i++) {
        total += chain.tiers[i].points;
      }
    }
    for (const single of SINGLE_ACHIEVEMENTS) {
      if (this.claimedSingles.has(single.id)) {
        total += single.points;
      }
    }
    return total;
  }

  public getCurrentRank(): HonorRankDef {
    const pts = this.getPoints();
    let current = HONOR_RANKS[0];
    for (const r of HONOR_RANKS) {
      if (pts >= r.requiredPoints) current = r;
      else break;
    }
    return current;
  }

  public claimChain(chainId: string): AchievementReward | null {
    const chain = ACHIEVEMENT_CHAINS.find((c) => c.id === chainId);
    if (!chain) return null;
    const claimed = this.claimedTiers[chainId] ?? 0;
    const unlocked = this.unlockedTiers[chainId] ?? 0;
    if (claimed >= unlocked || claimed >= chain.tiers.length) return null;
    const reward = chain.tiers[claimed].reward;
    this.claimedTiers[chainId] = claimed + 1;
    return { ...reward };
  }

  public claimSingle(singleId: string): AchievementReward | null {
    const single = SINGLE_ACHIEVEMENTS.find((s) => s.id === singleId);
    if (!single) return null;
    if (!this.unlockedSingles.has(singleId) || this.claimedSingles.has(singleId)) return null;
    this.claimedSingles.add(singleId);
    return { ...single.reward };
  }

  public claimRank(rank: number): AchievementReward | null {
    const def = HONOR_RANKS.find((r) => r.rank === rank);
    if (!def || def.rank <= 1) return null;
    if (this.claimedRanks.has(rank)) return null;
    if (this.getPoints() < def.requiredPoints) return null;
    this.claimedRanks.add(rank);
    return { ...def.reward };
  }

  /** 一键领取所有已达成成就与随之解锁的荣誉段位晋升大礼 */
  public claimAll(): { reward: AchievementReward; claimedCount: number } {
    const rewards: AchievementReward[] = [];
    let claimedCount = 0;

    for (const chain of ACHIEVEMENT_CHAINS) {
      while ((this.claimedTiers[chain.id] ?? 0) < (this.unlockedTiers[chain.id] ?? 0)) {
        const r = this.claimChain(chain.id);
        if (!r) break;
        rewards.push(r);
        claimedCount += 1;
      }
    }

    for (const single of SINGLE_ACHIEVEMENTS) {
      if (this.unlockedSingles.has(single.id) && !this.claimedSingles.has(single.id)) {
        const r = this.claimSingle(single.id);
        if (r) {
          rewards.push(r);
          claimedCount += 1;
        }
      }
    }

    // 点数更新后再领取所有已达成的段位晋升礼
    const points = this.getPoints();
    for (const def of HONOR_RANKS) {
      if (def.rank > 1 && points >= def.requiredPoints && !this.claimedRanks.has(def.rank)) {
        const r = this.claimRank(def.rank);
        if (r) {
          rewards.push(r);
          claimedCount += 1;
        }
      }
    }

    return { reward: mergeAchievementRewards(rewards), claimedCount };
  }

  public isTitleUnlocked(titleId: string): boolean {
    const def = TITLE_CATALOG.find((t) => t.id === titleId);
    if (!def) return false;
    if (def.requireRank !== undefined) {
      return this.getCurrentRank().rank >= def.requireRank;
    }
    if (def.requireSingleId !== undefined) {
      return this.unlockedSingles.has(def.requireSingleId);
    }
    if (def.requireChain !== undefined) {
      return (this.unlockedTiers[def.requireChain.id] ?? 0) >= def.requireChain.tier;
    }
    return false;
  }

  public equipTitle(titleId: string | null): boolean {
    if (titleId === null) {
      this.equippedTitleId = null;
      return true;
    }
    if (!this.isTitleUnlocked(titleId)) return false;
    this.equippedTitleId = titleId;
    return true;
  }

  public getEquippedTitle(): TitleDef | null {
    if (!this.equippedTitleId) return null;
    return TITLE_CATALOG.find((t) => t.id === this.equippedTitleId) ?? null;
  }

  public getSummary(): AchievementSummaryView {
    const points = this.getPoints();
    const currentRank = this.getCurrentRank();
    const nextRank = HONOR_RANKS.find((r) => r.rank === currentRank.rank + 1) ?? null;
    const rankProgressPct = nextRank
      ? Math.max(
          0,
          Math.min(
            100,
            ((points - currentRank.requiredPoints) / Math.max(1, nextRank.requiredPoints - currentRank.requiredPoints)) * 100
          )
        )
      : 100;

    let claimableChains = 0;
    let completedSteps = 0;
    let totalSteps = 0;
    for (const chain of ACHIEVEMENT_CHAINS) {
      totalSteps += chain.tiers.length;
      const claimed = this.claimedTiers[chain.id] ?? 0;
      const unlocked = this.unlockedTiers[chain.id] ?? 0;
      completedSteps += claimed;
      if (unlocked > claimed) claimableChains += unlocked - claimed;
    }

    let claimableSingles = 0;
    for (const s of SINGLE_ACHIEVEMENTS) {
      totalSteps += 1;
      if (this.claimedSingles.has(s.id)) completedSteps += 1;
      else if (this.unlockedSingles.has(s.id)) claimableSingles += 1;
    }

    let claimableRanks = 0;
    for (const r of HONOR_RANKS) {
      if (r.rank > 1 && points >= r.requiredPoints && !this.claimedRanks.has(r.rank)) {
        claimableRanks += 1;
      }
    }

    let unlockedTitles = 0;
    for (const t of TITLE_CATALOG) {
      if (this.isTitleUnlocked(t.id)) unlockedTitles += 1;
    }

    return {
      points,
      totalPossiblePoints: TOTAL_POSSIBLE_POINTS,
      currentRank,
      nextRank,
      rankProgressPct,
      claimableChains,
      claimableSingles,
      claimableRanks,
      totalClaimable: claimableChains + claimableSingles + claimableRanks,
      completedSteps,
      totalSteps,
      unlockedTitles,
      totalTitles: TITLE_CATALOG.length,
      equippedTitle: this.getEquippedTitle(),
    };
  }

  public getChainViews(derived: DerivedMetrics): AchievementChainView[] {
    const views: AchievementChainView[] = ACHIEVEMENT_CHAINS.map((chain) => this.buildChainView(chain, derived));
    // 可领取置顶，其次未完成，最后已全满
    return views.sort((a, b) => {
      if (a.claimable !== b.claimable) return a.claimable ? -1 : 1;
      if (a.allClaimed !== b.allClaimed) return a.allClaimed ? 1 : -1;
      return b.progressPct - a.progressPct;
    });
  }

  private buildChainView(chain: AchievementChainDef, derived: DerivedMetrics): AchievementChainView {
    const claimed = this.claimedTiers[chain.id] ?? 0;
    const unlocked = this.unlockedTiers[chain.id] ?? 0;
    const allClaimed = claimed >= chain.tiers.length;
    const tierIndex = allClaimed ? chain.tiers.length - 1 : claimed;
    const tier = chain.tiers[tierIndex];
    const targetLabel = formatTierTarget(tier, chain.metric);
    const claimable = !allClaimed && unlocked > claimed;

    let progressText = '';
    let progressPct = 0;
    if (allClaimed) {
      progressText = '已全部达成';
      progressPct = 100;
    } else if (chain.isBigNumber && tier.targetBn) {
      const cur = this.getMetricBigNumber(chain.metric);
      const tgt = new BigNumber(tier.targetBn[0], tier.targetBn[1]);
      progressText = `${cur.format()} / ${tgt.format()}`;
      if (cur.gte(tgt)) {
        progressPct = 100;
      } else {
        const ratio = cur.div(tgt).toNumber();
        progressPct = Number.isFinite(ratio) ? Math.max(0, Math.min(99, ratio * 100)) : 0;
      }
    } else {
      const cur = this.getMetricNumber(chain.metric, derived);
      const tgt = tier.target ?? 1;
      const curStr = chain.metric === 'maxStage' ? formatStageNumber(cur) : formatAchievementNumber(Math.min(cur, tgt));
      progressText = `${curStr} / ${targetLabel}`;
      progressPct = Math.max(0, Math.min(100, (cur / Math.max(1, tgt)) * 100));
    }

    return {
      id: chain.id,
      category: chain.category,
      name: chain.name,
      desc: chain.descTemplate(targetLabel),
      currentTier: allClaimed ? chain.tiers.length : tierIndex + 1,
      totalTiers: chain.tiers.length,
      allClaimed,
      claimable,
      progressText,
      progressPct,
      points: tier.points,
      reward: tier.reward,
    };
  }

  public getSingleViews(derived: DerivedMetrics): SingleAchievementView[] {
    const views: SingleAchievementView[] = SINGLE_ACHIEVEMENTS.map((s) => this.buildSingleView(s, derived));
    return views.sort((a, b) => {
      if (a.claimable !== b.claimable) return a.claimable ? -1 : 1;
      if (a.claimed !== b.claimed) return a.claimed ? 1 : -1;
      if (a.hidden !== b.hidden) return a.hidden ? 1 : -1;
      return b.progressPct - a.progressPct;
    });
  }

  private buildSingleView(s: SingleAchievementDef, derived: DerivedMetrics): SingleAchievementView {
    const unlocked = this.unlockedSingles.has(s.id);
    const claimed = this.claimedSingles.has(s.id);
    const hidden = Boolean(s.hidden);
    const revealed = !hidden || unlocked;
    const tgt = s.target ?? 1;
    const cur = this.getMetricNumber(s.metric, derived);
    const pct = unlocked ? 100 : Math.max(0, Math.min(100, (cur / Math.max(1, tgt)) * 100));

    return {
      id: s.id,
      name: revealed ? s.name : '？？？',
      desc: revealed ? s.desc : `线索：${s.clue ?? '探索世界以发掘隐藏奇迹'}`,
      hidden,
      revealed,
      unlocked,
      claimed,
      claimable: unlocked && !claimed,
      progressText: revealed
        ? unlocked
          ? '已达成'
          : `${formatAchievementNumber(Math.min(cur, tgt))} / ${formatAchievementNumber(tgt)}`
        : '隐藏条件',
      progressPct: revealed ? pct : 0,
      points: s.points,
      reward: s.reward,
    };
  }

  public getRankViews(): HonorRankView[] {
    const points = this.getPoints();
    return HONOR_RANKS.map((r) => {
      const reached = points >= r.requiredPoints;
      const claimed = r.rank === 1 ? true : this.claimedRanks.has(r.rank);
      return {
        ...r,
        reached,
        claimed,
        claimable: r.rank > 1 && reached && !claimed,
      };
    });
  }

  public getTitleViews(): TitleView[] {
    return TITLE_CATALOG.map((t) => ({
      ...t,
      unlocked: this.isTitleUnlocked(t.id),
      equipped: this.equippedTitleId === t.id,
    }));
  }
}
