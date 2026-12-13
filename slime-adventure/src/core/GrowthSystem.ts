import { BigNumber } from './BigNumber';

export type StatKey = 'atk' | 'hp' | 'hpRegen' | 'aspd' | 'critRate' | 'critDmg';

export type BuyMode = 1 | 10 | 100 | 'MAX';

export interface StatDefinition {
  key: StatKey;
  name: string;
  shortDesc: string;
  baseCost: number;
  costGrowth: number;
  maxLevel: number | null;
  accentColor: string;
}

export const STAT_DEFINITIONS: StatDefinition[] = [
  {
    key: 'atk',
    name: '攻击力',
    shortDesc: '提升基础伤害',
    baseCost: 10,
    costGrowth: 1.055,
    maxLevel: null,
    accentColor: '#f97316',
  },
  {
    key: 'hp',
    name: '生命值',
    shortDesc: '提升最大血量',
    baseCost: 10,
    costGrowth: 1.055,
    maxLevel: null,
    accentColor: '#22c55e',
  },
  {
    key: 'hpRegen',
    name: '生命回复',
    shortDesc: '每秒自动回血',
    baseCost: 12,
    costGrowth: 1.055,
    maxLevel: null,
    accentColor: '#10b981',
  },
  {
    key: 'aspd',
    name: '攻击速度',
    shortDesc: '每秒攻击次数',
    baseCost: 25,
    costGrowth: 1.08,
    maxLevel: 200,
    accentColor: '#38bdf8',
  },
  {
    key: 'critRate',
    name: '暴击率',
    shortDesc: '触发暴击概率',
    baseCost: 25,
    costGrowth: 1.07,
    maxLevel: 200,
    accentColor: '#facc15',
  },
  {
    key: 'critDmg',
    name: '暴击伤害',
    shortDesc: '暴击伤害倍率',
    baseCost: 20,
    costGrowth: 1.06,
    maxLevel: null,
    accentColor: '#f43f5e',
  },
];

export type StatLevels = Record<StatKey, number>;

export interface ComputedStats {
  atk: BigNumber;
  maxHp: BigNumber;
  hpRegen: BigNumber;
  aspd: number; // 次/秒
  critRate: number; // 0 ~ 1
  critDmg: number; // 倍率，如 1.5 表示 150%
}

export function createInitialStatLevels(): StatLevels {
  return {
    atk: 1,
    hp: 1,
    hpRegen: 1,
    aspd: 1,
    critRate: 1,
    critDmg: 1,
  };
}

export function getStatDefinition(key: StatKey): StatDefinition {
  const found = STAT_DEFINITIONS.find((d) => d.key === key);
  if (!found) throw new Error(`Unknown stat key: ${key}`);
  return found;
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

  return { atk, maxHp, hpRegen, aspd, critRate, critDmg };
}

/**
 * 计算从 currentLevel 升 count 级的总金币消耗（等比数列求和 O(1)）
 */
export function getUpgradeCost(key: StatKey, currentLevel: number, count: number): BigNumber {
  if (count <= 0) return BigNumber.ZERO;
  const def = getStatDefinition(key);
  const firstCost = BigNumber.from(def.baseCost).mul(BigNumber.pow(def.costGrowth, currentLevel - 1));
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
  // log_r(ratio) = (log10(m) + e) / log10(r)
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
  }
}
