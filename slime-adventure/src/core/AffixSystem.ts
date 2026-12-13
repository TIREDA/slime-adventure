import { RARITY_MAP, RarityId } from '../data/catalog';

export type RegularWeaponAffixKind =
  | 'atkPct'
  | 'critRate'
  | 'critDmg'
  | 'aspdPct'
  | 'doubleShot'
  | 'bossDmg'
  | 'skillDmg'
  | 'executeDmg';

export type RegularArmorAffixKind =
  | 'hpPct'
  | 'hpRegenPct'
  | 'dmgReduce'
  | 'reflectDmg'
  | 'dodge'
  | 'goldPct';

export type SpecialAffixKind =
  | 'steal_gem'
  | 'corpse_explode'
  | 'cd_reset'
  | 'blood_blade'
  | 'unyielding_wall';

export type AffixKind = RegularWeaponAffixKind | RegularArmorAffixKind | SpecialAffixKind;

export type AffixTier = 'normal' | 'legendary' | 'forbidden' | 'ancient';

export interface ItemAffix {
  kind: AffixKind;
  value: number;
  tier: AffixTier;
  label: string;
}

export interface AffixRollResult {
  affixes: ItemAffix[];
  isAncient: boolean;
}

export interface AffixSummary {
  atkAdd: number;
  hpAdd: number;
  hpRegenAdd: number;
  critRateAdd: number;
  critDmgAdd: number;
  aspdAdd: number;
  doubleShotAdd: number;
  bossDmgAdd: number;
  skillDmgAdd: number;
  executeDmgAdd: number;
  dmgReduceAdd: number;
  reflectDmgPct: number;
  dodgeAdd: number;
  goldAdd: number;
  hasStealGem: boolean;
  hasCorpseExplode: boolean;
  hasCdReset: boolean;
  hasBloodBlade: boolean;
  hasUnyieldingWall: boolean;
}

export const AFFIX_REFORGE_BASE_COST = 2; // 每次重铸消耗基础重铸石
export const AFFIX_EXTRACT_COST = 3; // 无损萃取消耗重铸石

interface RegularAffixDef {
  kind: RegularWeaponAffixKind | RegularArmorAffixKind;
  name: string;
  baseMin: number;
  baseMax: number;
  scoreWeight: number;
}

const WEAPON_REGULAR_POOL: RegularAffixDef[] = [
  { kind: 'atkPct', name: '攻击力', baseMin: 0.05, baseMax: 0.1, scoreWeight: 1.4 },
  { kind: 'critRate', name: '暴击率', baseMin: 0.015, baseMax: 0.035, scoreWeight: 2.2 },
  { kind: 'critDmg', name: '暴击伤害', baseMin: 0.08, baseMax: 0.16, scoreWeight: 1.1 },
  { kind: 'aspdPct', name: '攻击速度', baseMin: 0.03, baseMax: 0.06, scoreWeight: 1.5 },
  { kind: 'doubleShot', name: '双重射击', baseMin: 0.02, baseMax: 0.05, scoreWeight: 1.8 },
  { kind: 'bossDmg', name: 'Boss 增伤', baseMin: 0.06, baseMax: 0.12, scoreWeight: 1.3 },
  { kind: 'skillDmg', name: '技能伤害', baseMin: 0.06, baseMax: 0.14, scoreWeight: 1.2 },
  { kind: 'executeDmg', name: '斩杀增伤', baseMin: 0.08, baseMax: 0.16, scoreWeight: 1.1 },
];

const ARMOR_REGULAR_POOL: RegularAffixDef[] = [
  { kind: 'hpPct', name: '最大生命', baseMin: 0.06, baseMax: 0.12, scoreWeight: 1.1 },
  { kind: 'hpRegenPct', name: '生命回复', baseMin: 0.08, baseMax: 0.16, scoreWeight: 0.9 },
  { kind: 'dmgReduce', name: '伤害减免', baseMin: 0.02, baseMax: 0.045, scoreWeight: 1.8 },
  { kind: 'reflectDmg', name: '受击反伤', baseMin: 0.15, baseMax: 0.35, scoreWeight: 0.9 },
  { kind: 'dodge', name: '闪避率', baseMin: 0.015, baseMax: 0.035, scoreWeight: 1.6 },
  { kind: 'goldPct', name: '金币掉落', baseMin: 0.06, baseMax: 0.14, scoreWeight: 1.4 },
];

const SPECIAL_AFFIX_META: Record<
  SpecialAffixKind,
  { tier: AffixTier; value: number; label: string; score: number }
> = {
  steal_gem: {
    tier: 'legendary',
    value: 0.05,
    label: '【偷天换日】暴击 5% 掉 1 钻（每波限 3）',
    score: 90,
  },
  corpse_explode: {
    tier: 'legendary',
    value: 1.2,
    label: '【连环尸爆】击杀触发 120% 攻击范围爆破',
    score: 95,
  },
  cd_reset: {
    tier: 'legendary',
    value: 0.08,
    label: '【冷却清零】放技能 8% 刷新全部技能冷却',
    score: 110,
  },
  blood_blade: {
    tier: 'forbidden',
    value: 0.45,
    label: '【以血换刃】生命 -20%，最终攻击 +45%',
    score: 115,
  },
  unyielding_wall: {
    tier: 'ancient',
    value: 2.0,
    label: '【不屈壁垒】致命伤留 1 血并获 2 秒无敌（每波 1 次）',
    score: 130,
  },
};

export function getAffixSlotCount(rarity: RarityId): number {
  const order = RARITY_MAP[rarity].order;
  if (order <= 1) return 0; // common / uncommon
  if (order === 2) return 1; // rare
  if (order === 3) return 2; // epic
  if (order === 4) return 3; // legendary
  return 4; // mythic / exotic
}

export function getAncientChance(rarity: RarityId): number {
  const order = RARITY_MAP[rarity].order;
  if (order === 3 || order === 4) return 0.03; // epic / legendary: 3%
  if (order >= 5) return 0.05; // mythic / exotic: 5%
  return 0;
}

function getRarityScale(rarity: RarityId): number {
  const order = RARITY_MAP[rarity].order;
  if (order <= 2) return 1.0;
  if (order === 3) return 1.25;
  if (order === 4) return 1.5;
  if (order === 5) return 1.8;
  return 2.1;
}

function rollRegularAffix(
  category: 'weapon' | 'armor',
  rarity: RarityId,
  rng: () => number
): ItemAffix {
  const pool = category === 'weapon' ? WEAPON_REGULAR_POOL : ARMOR_REGULAR_POOL;
  const def = pool[Math.floor(rng() * pool.length)];
  const scale = getRarityScale(rarity);
  const raw = (def.baseMin + rng() * (def.baseMax - def.baseMin)) * scale;
  const value = Number(raw.toFixed(4));
  return {
    kind: def.kind,
    value,
    tier: 'normal',
    label: `${def.name} +${(value * 100).toFixed(1)}%`,
  };
}

function rollSpecialAffix(category: 'weapon' | 'armor', isAncient: boolean, rng: () => number): ItemAffix {
  if (isAncient && category === 'armor') {
    const meta = SPECIAL_AFFIX_META.unyielding_wall;
    return { kind: 'unyielding_wall', value: meta.value, tier: 'ancient', label: meta.label };
  }
  const weaponSpecials: SpecialAffixKind[] = ['steal_gem', 'corpse_explode', 'cd_reset', 'blood_blade'];
  const armorSpecials: SpecialAffixKind[] = ['steal_gem', 'corpse_explode', 'unyielding_wall'];
  const list = category === 'weapon' ? weaponSpecials : armorSpecials;
  const kind = list[Math.floor(rng() * list.length)];
  const meta = SPECIAL_AFFIX_META[kind];
  return {
    kind,
    value: meta.value,
    tier: isAncient ? 'ancient' : meta.tier,
    label: meta.label,
  };
}

export function rollEquipAffixes(
  category: 'weapon' | 'armor',
  rarity: RarityId,
  options?: {
    existing?: ItemAffix[];
    lockedIndices?: number[];
    forceAncient?: boolean;
    preserveAncient?: boolean;
    rng?: () => number;
  }
): AffixRollResult {
  const slotCount = getAffixSlotCount(rarity);
  if (slotCount <= 0) return { affixes: [], isAncient: false };

  const rng = options?.rng ?? Math.random;
  const ancientChance = getAncientChance(rarity);
  const isAncient = Boolean(
    options?.forceAncient || options?.preserveAncient || (ancientChance > 0 && rng() < ancientChance)
  );
  const locked = new Set(options?.lockedIndices ?? []);
  const existing = options?.existing ?? [];
  const order = RARITY_MAP[rarity].order;

  const affixes: ItemAffix[] = [];
  let hasSpecial = false;

  for (let i = 0; i < slotCount; i++) {
    if (locked.has(i) && existing[i]) {
      affixes.push({ ...existing[i] });
      if (existing[i].tier !== 'normal') hasSpecial = true;
      continue;
    }

    // 最后一个槽位：若触发太古必出 1 条特殊机制词条；金/红/彩有 12% 概率出传奇/禁忌词条
    const isLastSlot = i === slotCount - 1;
    if (isLastSlot && !hasSpecial && (isAncient || (order >= 4 && rng() < 0.12))) {
      affixes.push(rollSpecialAffix(category, isAncient, rng));
      hasSpecial = true;
    } else {
      affixes.push(rollRegularAffix(category, rarity, rng));
    }
  }

  return { affixes, isAncient };
}

export function scoreEquipAffixes(affixes: ItemAffix[] | undefined, isAncient = false): number {
  if (!affixes || affixes.length === 0) return 0;
  let score = isAncient ? 40 : 0;
  for (const a of affixes) {
    if (a.kind in SPECIAL_AFFIX_META) {
      score += SPECIAL_AFFIX_META[a.kind as SpecialAffixKind].score;
    } else {
      const def =
        WEAPON_REGULAR_POOL.find((d) => d.kind === a.kind) ??
        ARMOR_REGULAR_POOL.find((d) => d.kind === a.kind);
      const weight = def?.scoreWeight ?? 1;
      score += a.value * 100 * weight;
    }
  }
  return Number(score.toFixed(2));
}

export function summarizeEquipAffixes(affixLists: Array<ItemAffix[] | undefined>): AffixSummary {
  const summary: AffixSummary = {
    atkAdd: 0,
    hpAdd: 0,
    hpRegenAdd: 0,
    critRateAdd: 0,
    critDmgAdd: 0,
    aspdAdd: 0,
    doubleShotAdd: 0,
    bossDmgAdd: 0,
    skillDmgAdd: 0,
    executeDmgAdd: 0,
    dmgReduceAdd: 0,
    reflectDmgPct: 0,
    dodgeAdd: 0,
    goldAdd: 0,
    hasStealGem: false,
    hasCorpseExplode: false,
    hasCdReset: false,
    hasBloodBlade: false,
    hasUnyieldingWall: false,
  };

  for (const list of affixLists) {
    if (!list) continue;
    for (const a of list) {
      switch (a.kind) {
        case 'atkPct':
          summary.atkAdd += a.value;
          break;
        case 'hpPct':
          summary.hpAdd += a.value;
          break;
        case 'hpRegenPct':
          summary.hpRegenAdd += a.value;
          break;
        case 'critRate':
          summary.critRateAdd += a.value;
          break;
        case 'critDmg':
          summary.critDmgAdd += a.value;
          break;
        case 'aspdPct':
          summary.aspdAdd += a.value;
          break;
        case 'doubleShot':
          summary.doubleShotAdd += a.value;
          break;
        case 'bossDmg':
          summary.bossDmgAdd += a.value;
          break;
        case 'skillDmg':
          summary.skillDmgAdd += a.value;
          break;
        case 'executeDmg':
          summary.executeDmgAdd += a.value;
          break;
        case 'dmgReduce':
          summary.dmgReduceAdd += a.value;
          break;
        case 'reflectDmg':
          summary.reflectDmgPct += a.value;
          break;
        case 'dodge':
          summary.dodgeAdd += a.value;
          break;
        case 'goldPct':
          summary.goldAdd += a.value;
          break;
        case 'steal_gem':
          summary.hasStealGem = true;
          break;
        case 'corpse_explode':
          summary.hasCorpseExplode = true;
          break;
        case 'cd_reset':
          summary.hasCdReset = true;
          break;
        case 'blood_blade':
          summary.hasBloodBlade = true;
          summary.atkAdd += 0.45;
          summary.hpAdd -= 0.2;
          break;
        case 'unyielding_wall':
          summary.hasUnyieldingWall = true;
          break;
      }
    }
  }

  return summary;
}
