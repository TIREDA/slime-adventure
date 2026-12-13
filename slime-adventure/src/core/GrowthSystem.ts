import { BigNumber } from './BigNumber';

export type BasicStatKey = 'atk' | 'hp' | 'hpRegen' | 'aspd' | 'critRate' | 'critDmg';
export type AdvancedStatKey =
  | 'doubleShot'
  | 'skillHaste'
  | 'companionSynergy'
  | 'bossBreaker'
  | 'treasureSense'
  | 'comboBlast';
export type StatKey = BasicStatKey | AdvancedStatKey;
export type StatTier = 'basic' | 'advanced';

export type BuyMode = 1 | 10 | 100 | 'MAX';

export interface StatDefinition {
  key: StatKey;
  tier: StatTier;
  unlockStageIndex?: number;
  name: string;
  shortDesc: string;
  baseCost: number;
  costGrowth: number;
  maxLevel: number | null;
  accentColor: string;
}

export const ADVANCED_GROWTH_UNLOCK_STAGE = 21; // 通关 2-10（到达 3-1）

export const STAT_DEFINITIONS: StatDefinition[] = [
  // ===== 基础 6 项（1-1 开局解锁） =====
  {
    key: 'atk',
    tier: 'basic',
    name: '攻击力',
    shortDesc: '提升基础伤害',
    baseCost: 10,
    costGrowth: 1.055,
    maxLevel: null,
    accentColor: '#f97316',
  },
  {
    key: 'hp',
    tier: 'basic',
    name: '生命值',
    shortDesc: '提升最大血量',
    baseCost: 10,
    costGrowth: 1.055,
    maxLevel: null,
    accentColor: '#22c55e',
  },
  {
    key: 'hpRegen',
    tier: 'basic',
    name: '生命回复',
    shortDesc: '每秒自动回血',
    baseCost: 12,
    costGrowth: 1.055,
    maxLevel: null,
    accentColor: '#10b981',
  },
  {
    key: 'aspd',
    tier: 'basic',
    name: '攻击速度',
    shortDesc: '每秒攻击次数',
    baseCost: 25,
    costGrowth: 1.08,
    maxLevel: 200,
    accentColor: '#38bdf8',
  },
  {
    key: 'critRate',
    tier: 'basic',
    name: '暴击率',
    shortDesc: '触发暴击概率',
    baseCost: 25,
    costGrowth: 1.07,
    maxLevel: 200,
    accentColor: '#facc15',
  },
  {
    key: 'critDmg',
    tier: 'basic',
    name: '暴击伤害',
    shortDesc: '暴击伤害倍率',
    baseCost: 20,
    costGrowth: 1.06,
    maxLevel: null,
    accentColor: '#f43f5e',
  },

  // ===== 进阶 6 项（通关 2-10 解锁，机制与 BD 放大器） =====
  {
    key: 'doubleShot',
    tier: 'advanced',
    unlockStageIndex: ADVANCED_GROWTH_UNLOCK_STAGE,
    name: '双重射击',
    shortDesc: '普攻概率连发 2 枚弹道',
    baseCost: 3000,
    costGrowth: 1.08,
    maxLevel: 100,
    accentColor: '#fb923c',
  },
  {
    key: 'skillHaste',
    tier: 'advanced',
    unlockStageIndex: ADVANCED_GROWTH_UNLOCK_STAGE,
    name: '技能急速',
    shortDesc: '缩短全部主动技能冷却',
    baseCost: 3500,
    costGrowth: 1.09,
    maxLevel: 70,
    accentColor: '#818cf8',
  },
  {
    key: 'companionSynergy',
    tier: 'advanced',
    unlockStageIndex: ADVANCED_GROWTH_UNLOCK_STAGE,
    name: '同伴协同',
    shortDesc: '同伴继承主角暴击率与暴伤',
    baseCost: 3000,
    costGrowth: 1.08,
    maxLevel: 100,
    accentColor: '#34d399',
  },
  {
    key: 'bossBreaker',
    tier: 'advanced',
    unlockStageIndex: ADVANCED_GROWTH_UNLOCK_STAGE,
    name: 'Boss 破甲',
    shortDesc: '对 Boss 增伤并延长限时',
    baseCost: 4000,
    costGrowth: 1.1,
    maxLevel: 50,
    accentColor: '#ef4444',
  },
  {
    key: 'treasureSense',
    tier: 'advanced',
    unlockStageIndex: ADVANCED_GROWTH_UNLOCK_STAGE,
    name: '精英嗅觉',
    shortDesc: '提升金币掉落与特殊怪率',
    baseCost: 2500,
    costGrowth: 1.08,
    maxLevel: 100,
    accentColor: '#eab308',
  },
  {
    key: 'comboBlast',
    tier: 'advanced',
    unlockStageIndex: ADVANCED_GROWTH_UNLOCK_STAGE,
    name: '连击余震',
    shortDesc: '每 5 次普攻触发范围果冻溅射',
    baseCost: 3200,
    costGrowth: 1.08,
    maxLevel: 100,
    accentColor: '#c084fc',
  },
];

export const BASIC_STAT_KEYS: BasicStatKey[] = ['atk', 'hp', 'hpRegen', 'aspd', 'critRate', 'critDmg'];
export const ADVANCED_STAT_KEYS: AdvancedStatKey[] = [
  'doubleShot',
  'skillHaste',
  'companionSynergy',
  'bossBreaker',
  'treasureSense',
  'comboBlast',
];

export type StatLevels = Record<StatKey, number>;

export interface ComputedAdvancedStats {
  doubleShotChance: number; // 0 ~ 0.50
  skillHasteCdr: number; // 0 ~ 0.35
  companionCritInherit: number; // 0 ~ 0.50
  bossDmgBonus: number; // 0 ~ 1.00
  bossTimeBonusSec: number; // 0 ~ 5
  treasureGoldBonus: number; // 0 ~ 1.50
  specialMonsterRateBonus: number; // 0 ~ 0.10
  comboBlastMult: number; // 0 或 0.614 ~ 2.00
}

export interface ComputedStats {
  atk: BigNumber;
  maxHp: BigNumber;
  hpRegen: BigNumber;
  aspd: number; // 次/秒
  critRate: number; // 0 ~ 1
  critDmg: number; // 倍率，如 1.5 表示 150%
  advanced: ComputedAdvancedStats;
}

export function createInitialStatLevels(): StatLevels {
  return {
    atk: 1,
    hp: 1,
    hpRegen: 1,
    aspd: 1,
    critRate: 1,
    critDmg: 1,
    doubleShot: 0,
    skillHaste: 0,
    companionSynergy: 0,
    bossBreaker: 0,
    treasureSense: 0,
    comboBlast: 0,
  };
}

export function getStatDefinition(key: StatKey): StatDefinition {
  const found = STAT_DEFINITIONS.find((d) => d.key === key);
  if (!found) throw new Error(`Unknown stat key: ${key}`);
  return found;
}

export function getStatsByTier(tier: StatTier): StatDefinition[] {
  return STAT_DEFINITIONS.filter((d) => d.tier === tier);
}

export function isStatUnlocked(key: StatKey, maxStageReached: number): boolean {
  const def = getStatDefinition(key);
  if (def.tier === 'basic' || !def.unlockStageIndex) return true;
  return maxStageReached >= def.unlockStageIndex;
}

export function computeAdvancedStats(levels: Partial<StatLevels>): ComputedAdvancedStats {
  const doubleLv = Math.max(0, Math.min(100, Math.floor(levels.doubleShot ?? 0)));
  const hasteLv = Math.max(0, Math.min(70, Math.floor(levels.skillHaste ?? 0)));
  const synergyLv = Math.max(0, Math.min(100, Math.floor(levels.companionSynergy ?? 0)));
  const bossLv = Math.max(0, Math.min(50, Math.floor(levels.bossBreaker ?? 0)));
  const treasureLv = Math.max(0, Math.min(100, Math.floor(levels.treasureSense ?? 0)));
  const comboLv = Math.max(0, Math.min(100, Math.floor(levels.comboBlast ?? 0)));

  return {
    doubleShotChance: Number((doubleLv * 0.005).toFixed(4)),
    skillHasteCdr: Number(Math.min(0.35, hasteLv * 0.005).toFixed(4)),
    companionCritInherit: Number((synergyLv * 0.005).toFixed(4)),
    bossDmgBonus: Number((bossLv * 0.02).toFixed(4)),
    bossTimeBonusSec: Math.floor(bossLv / 10),
    treasureGoldBonus: Number((treasureLv * 0.015).toFixed(4)),
    specialMonsterRateBonus: Number((treasureLv * 0.001).toFixed(4)),
    comboBlastMult: comboLv <= 0 ? 0 : Number(Math.min(2.0, 0.6 + comboLv * 0.014).toFixed(4)),
  };
}

export function computeHeroStats(levels: StatLevels): ComputedStats {
  const atkLv = Math.max(1, levels.atk);
  const hpLv = Math.max(1, levels.hp);
  const regenLv = Math.max(1, levels.hpRegen);
  const aspdLv = Math.max(1, Math.min(200, levels.aspd));
  const critRateLv = Math.max(1, Math.min(200, levels.critRate));
  const critDmgLv = Math.max(1, levels.critDmg);

  const atk = BigNumber.from(10)
    .add(BigNumber.from((atkLv - 1) * 0.55).mul(BigNumber.pow(1.0035, atkLv - 1)))
    .floor();

  const maxHp = BigNumber.from(90)
    .add(BigNumber.from((hpLv - 1) * 5.0).mul(BigNumber.pow(1.0035, hpLv - 1)))
    .floor();

  const hpRegen = BigNumber.from(1.5)
    .add(BigNumber.from((regenLv - 1) * 0.25).mul(BigNumber.pow(1.0035, regenLv - 1)))
    .floor()
    .max(1);

  const aspd = Number((1.0 + (aspdLv - 1) * 0.01).toFixed(2));
  const critRate = critRateLv >= 200 ? 1 : Math.min(1, 0.05 + (critRateLv - 1) * 0.00475);
  const critDmg = 1.5 + (critDmgLv - 1) * 0.02;

  return {
    atk,
    maxHp,
    hpRegen,
    aspd,
    critRate,
    critDmg,
    advanced: computeAdvancedStats(levels),
  };
}

/**
 * 计算从 currentLevel 升 count 级的总金币消耗（等比数列求和 O(1)）
 * - 基础项从 Lv.1 起步：Lv.1 -> Lv.2 消耗 baseCost * r^0
 * - 进阶项从 Lv.0 起步：Lv.0 -> Lv.1 消耗 baseCost * r^0
 */
export function getUpgradeCost(key: StatKey, currentLevel: number, count: number): BigNumber {
  if (count <= 0) return BigNumber.ZERO;
  const def = getStatDefinition(key);
  const baseExponent = def.tier === 'advanced' ? Math.max(0, currentLevel) : Math.max(0, currentLevel - 1);
  const firstCost = BigNumber.from(def.baseCost).mul(BigNumber.pow(def.costGrowth, baseExponent));
  if (count === 1) return firstCost.floor().max(1);

  const rPowN = BigNumber.pow(def.costGrowth, count);
  const total = firstCost.mul(rPowN.sub(1)).div(def.costGrowth - 1);
  return total.floor().max(1);
}

/**
 * 计算当前金币与模式下可购买的级数及总费用
 */
export function calculatePurchasePlan(
  key: StatKey,
  currentLevel: number,
  gold: BigNumber,
  mode: BuyMode
): { levelsToBuy: number; cost: BigNumber; isMaxed: boolean; canAfford: boolean } {
  const def = getStatDefinition(key);
  const remaining = def.maxLevel === null ? Infinity : Math.max(0, def.maxLevel - currentLevel);

  if (remaining <= 0) {
    return { levelsToBuy: 0, cost: BigNumber.ZERO, isMaxed: true, canAfford: false };
  }

  if (mode !== 'MAX') {
    const targetCount = Math.min(mode, remaining);
    const cost = getUpgradeCost(key, currentLevel, targetCount);
    return {
      levelsToBuy: targetCount,
      cost,
      isMaxed: false,
      canAfford: gold.gte(cost),
    };
  }

  // MAX 模式：先看 1 级能不能买
  const singleCost = getUpgradeCost(key, currentLevel, 1);
  if (gold.lt(singleCost)) {
    return { levelsToBuy: 1, cost: singleCost, isMaxed: false, canAfford: false };
  }

  // 解析法估算最大可买级数：firstCost * (r^n - 1) / (r - 1) <= gold
  const r = def.costGrowth;
  const ratio = gold.mul(r - 1).div(singleCost).add(1);
  const log10Ratio = Math.log10(Math.max(1, ratio.mantissa)) + ratio.exponent;
  let n = Math.floor(log10Ratio / Math.log10(r));
  n = Math.max(1, Math.min(n, remaining, 5000));

  // 微调避免浮点误差
  while (n > 1 && getUpgradeCost(key, currentLevel, n).gt(gold)) {
    n -= 1;
  }
  while (n < remaining && n < 5000 && getUpgradeCost(key, currentLevel, n + 1).lte(gold)) {
    n += 1;
  }

  const totalCost = getUpgradeCost(key, currentLevel, n);
  return {
    levelsToBuy: n,
    cost: totalCost,
    isMaxed: false,
    canAfford: gold.gte(totalCost),
  };
}

export function formatStatValue(key: StatKey, stats: ComputedStats): string {
  switch (key) {
    case 'atk':
      return stats.atk.format();
    case 'hp':
      return stats.maxHp.format();
    case 'hpRegen':
      return `${stats.hpRegen.format()}/秒`;
    case 'aspd':
      return `${stats.aspd.toFixed(2)}/秒`;
    case 'critRate':
      return `${(stats.critRate * 100).toFixed(1)}%`;
    case 'critDmg':
      return `${Math.round(stats.critDmg * 100)}%`;
    case 'doubleShot':
      return `${(stats.advanced.doubleShotChance * 100).toFixed(1)}%`;
    case 'skillHaste':
      return `-${(stats.advanced.skillHasteCdr * 100).toFixed(1)}% CD`;
    case 'companionSynergy':
      return `${(stats.advanced.companionCritInherit * 100).toFixed(1)}% 继承`;
    case 'bossBreaker':
      return `+${Math.round(stats.advanced.bossDmgBonus * 100)}% / +${stats.advanced.bossTimeBonusSec}s`;
    case 'treasureSense':
      return `+${(stats.advanced.treasureGoldBonus * 100).toFixed(1)}% 金币`;
    case 'comboBlast':
      return stats.advanced.comboBlastMult > 0
        ? `${Math.round(stats.advanced.comboBlastMult * 100)}% 溅射`
        : '未激活';
  }
}
