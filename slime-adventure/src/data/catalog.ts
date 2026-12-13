export type RarityId = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'exotic';

export type PoolType = 'equip' | 'skill' | 'companion';
export type ItemCategory = 'weapon' | 'armor' | 'skill' | 'companion';

export type ProjectileTemplate =
  | 'sword_wave'
  | 'thunder_lance'
  | 'meteor'
  | 'arcane_star'
  | 'ice_blade'
  | 'poison_needle'
  | 'fireball'
  | 'laser';

export type EquipSetTheme = 'heavy' | 'crit' | 'speed' | 'skill';

export interface EquipSetBonusDef {
  theme: EquipSetTheme;
  name: string;
  desc: string;
  atkAdd?: number;
  bossDmgAdd?: number;
  critRateAdd?: number;
  critDmgAdd?: number;
  aspdAdd?: number;
  doubleShotAdd?: number;
  skillDmgAdd?: number;
  skillCdrAdd?: number;
}

export const EQUIP_SET_BONUSES: Record<EquipSetTheme, EquipSetBonusDef> = {
  heavy: {
    theme: 'heavy',
    name: '重击共鸣',
    desc: '2件套：攻击力 +20%，Boss 增伤 +15%',
    atkAdd: 0.2,
    bossDmgAdd: 0.15,
  },
  crit: {
    theme: 'crit',
    name: '暴击共鸣',
    desc: '2件套：暴击率 +8%，暴击伤害 +35%',
    critRateAdd: 0.08,
    critDmgAdd: 0.35,
  },
  speed: {
    theme: 'speed',
    name: '极速共鸣',
    desc: '2件套：攻速 +12%，双重射击 +8%',
    aspdAdd: 0.12,
    doubleShotAdd: 0.08,
  },
  skill: {
    theme: 'skill',
    name: '奥术共鸣',
    desc: '2件套：技能伤害 +28%，技能冷却 -8%',
    skillDmgAdd: 0.28,
    skillCdrAdd: 0.08,
  },
};

export interface RarityMeta {
  id: RarityId;
  order: number;
  name: string;
  color: string;
  bg: string;
  border: string;
  glow: string;
}

export const RARITY_ORDER: RarityId[] = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythic',
  'exotic',
];

export const RARITY_MAP: Record<RarityId, RarityMeta> = {
  common: {
    id: 'common',
    order: 0,
    name: '普通',
    color: '#94a3b8',
    bg: '#f1f5f9',
    border: '#94a3b8',
    glow: 'rgba(148,163,184,0.35)',
  },
  uncommon: {
    id: 'uncommon',
    order: 1,
    name: '罕见',
    color: '#22c55e',
    bg: '#dcfce7',
    border: '#22c55e',
    glow: 'rgba(34,197,94,0.45)',
  },
  rare: {
    id: 'rare',
    order: 2,
    name: '稀有',
    color: '#0ea5e9',
    bg: '#e0f2fe',
    border: '#0ea5e9',
    glow: 'rgba(14,165,233,0.5)',
  },
  epic: {
    id: 'epic',
    order: 3,
    name: '史诗',
    color: '#a855f7',
    bg: '#f3e8ff',
    border: '#a855f7',
    glow: 'rgba(168,85,247,0.55)',
  },
  legendary: {
    id: 'legendary',
    order: 4,
    name: '传说',
    color: '#f59e0b',
    bg: '#ffedd5',
    border: '#f59e0b',
    glow: 'rgba(245,158,11,0.6)',
  },
  mythic: {
    id: 'mythic',
    order: 5,
    name: '神话',
    color: '#f43f5e',
    bg: '#ffe4e6',
    border: '#f43f5e',
    glow: 'rgba(244,63,94,0.65)',
  },
  exotic: {
    id: 'exotic',
    order: 6,
    name: '永恒',
    color: '#eab308',
    bg: '#fef9c3',
    border: '#eab308',
    glow: 'rgba(234,179,8,0.75)',
  },
};

export interface EquipItemDef {
  id: string;
  name: string;
  category: 'weapon' | 'armor';
  rarity: RarityId;
  setTheme: EquipSetTheme;
  projectileTemplate?: ProjectileTemplate;
  icon: string;
  baseEquipBonus: number; // 例如 0.25 = +25%
  baseOwnedBonus: number; // 已按 28 件总池守恒收敛
  nextTierId?: string;
}

export type SkillElement = 'fire' | 'ice' | 'thunder' | 'poison' | 'arcane' | 'physical';

export type SkillTraitPrimitive =
  | 'burn_zone'
  | 'bounce'
  | 'spread'
  | 'armor_break'
  | 'cd_refund'
  | 'double_cast'
  | 'lifesteal'
  | 'stun'
  | 'crit_cd_reduce';

export interface SkillSignatureTrait {
  name: string;
  kind: SkillTraitPrimitive;
  baseValue: number;
  awake20Value: number;
  awake50Value: number;
  desc: string;
}

export type SkillId = string;

export interface SkillItemDef {
  id: SkillId;
  name: string;
  rarity: RarityId;
  element: SkillElement;
  icon: string;
  desc: string;
  cooldown: number;
  baseMultiplier: number;
  baseOwnedAtkBonus: number;
  accentColor: string;
  signatureTrait: SkillSignatureTrait;
  nextTierId?: SkillId;
}

export const SKILL_ELEMENT_META: Record<
  SkillElement,
  { name: string; color: string; synergy2Desc: string; synergy4Desc: string }
> = {
  fire: { name: '火焰', color: '#f97316', synergy2Desc: '2火：攻击 +12%', synergy4Desc: '4火：攻击 +28% & 技能伤 +20%' },
  ice: { name: '寒冰', color: '#38bdf8', synergy2Desc: '2冰：减伤 +6%', synergy4Desc: '4冰：减伤 +14% & 暴伤 +30%' },
  thunder: { name: '雷霆', color: '#facc15', synergy2Desc: '2雷：暴率 +5%', synergy4Desc: '4雷：暴率 +12% & 暴伤 +35%' },
  poison: { name: '剧毒', color: '#a3e635', synergy2Desc: '2毒：Boss伤 +15%', synergy4Desc: '4毒：Boss伤 +35% & 技能伤 +15%' },
  arcane: { name: '奥术', color: '#a855f7', synergy2Desc: '2奥：技能CD -6%', synergy4Desc: '4奥：技能CD -12% & 技能伤 +25%' },
  physical: { name: '物理', color: '#22c55e', synergy2Desc: '2物：攻速 +8%', synergy4Desc: '4物：攻速 +18% & 攻击 +15%' },
};

export type CompanionRace = 'bird' | 'amphibian' | 'reptile' | 'beast' | 'dragon' | 'spirit';

export type CompanionPersonalityId =
  | 'miser'
  | 'hothead'
  | 'copycat'
  | 'spotlight'
  | 'guardian'
  | 'hunter';

export const COMPANION_PERSONALITIES: Record<
  CompanionPersonalityId,
  { name: string; desc: string }
> = {
  miser: { name: '守财奴', desc: '金币掉落 +15%' },
  hothead: { name: '暴躁老哥', desc: '自身攻速 +25%' },
  copycat: { name: '跟风怪', desc: '主角释放技能时追加 1 次协同攻击' },
  spotlight: { name: '抢镜王', desc: '自身暴击率额外 +25%' },
  guardian: { name: '守护者', desc: '主角伤害减免 +4%' },
  hunter: { name: '猎手', desc: '对 Boss 伤害 +12%' },
};

export const COMPANION_RACE_META: Record<
  CompanionRace,
  { name: string; synergy2Desc: string; synergy3Desc: string }
> = {
  bird: { name: '飞禽', synergy2Desc: '2飞禽：同伴伤 +20%', synergy3Desc: '3飞禽：同伴伤 +45% & 攻速 +8%' },
  amphibian: { name: '两栖', synergy2Desc: '2两栖：生命 +20%', synergy3Desc: '3两栖：生命 +45% & 金币 +15%' },
  reptile: { name: '爬虫', synergy2Desc: '2爬虫：Boss伤 +15%', synergy3Desc: '3爬虫：Boss伤 +35% & 同伴伤 +20%' },
  beast: { name: '灵兽', synergy2Desc: '2灵兽：暴伤 +25%', synergy3Desc: '3灵兽：暴伤 +55% & 暴率 +6%' },
  dragon: { name: '龙族', synergy2Desc: '2龙族：攻击 +18%', synergy3Desc: '3龙族：攻击 +40% & 技能伤 +20%' },
  spirit: { name: '幻灵', synergy2Desc: '2幻灵：技能伤 +20%', synergy3Desc: '3幻灵：技能伤 +45% & CD -6%' },
};

export type CompanionId = string;

export interface CompanionItemDef {
  id: CompanionId;
  name: string;
  rarity: RarityId;
  race: CompanionRace;
  personality: CompanionPersonalityId;
  icon: string;
  attackInterval: number;
  baseDamageMult: number;
  baseOwnedAtkBonus: number;
  projectileColor: number;
  bodyColor: number;
  spriteAsset?: string;
  nextTierId?: CompanionId;
}

/**
 * 武器图鉴（首批扩容至 28 把：7 阶 × 4 大流派主题，100% 保留旧版 7 ID，总持有加成严格守恒 = 20.86）
 */
export const WEAPON_CATALOG: EquipItemDef[] = [
  // Common (baseOwnedBonus = 0.0075 * 4 = 0.03)
  { id: 'wp_wood', name: '木质短棒', category: 'weapon', rarity: 'common', setTheme: 'heavy', projectileTemplate: 'sword_wave', icon: '🪵', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'wp_copper' },
  { id: 'wp_wood_crit', name: '尖刺弹弓', category: 'weapon', rarity: 'common', setTheme: 'crit', projectileTemplate: 'poison_needle', icon: '🏹', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'wp_copper_crit' },
  { id: 'wp_wood_speed', name: '疾风树枝', category: 'weapon', rarity: 'common', setTheme: 'speed', projectileTemplate: 'ice_blade', icon: '🌿', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'wp_copper_speed' },
  { id: 'wp_wood_skill', name: '学徒木杖', category: 'weapon', rarity: 'common', setTheme: 'skill', projectileTemplate: 'arcane_star', icon: '🪄', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'wp_copper_skill' },

  // Uncommon (baseOwnedBonus = 0.02 * 4 = 0.08)
  { id: 'wp_copper', name: '青铜短剑', category: 'weapon', rarity: 'uncommon', setTheme: 'heavy', projectileTemplate: 'sword_wave', icon: '🗡️', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'wp_iron' },
  { id: 'wp_copper_crit', name: '猎手匕首', category: 'weapon', rarity: 'uncommon', setTheme: 'crit', projectileTemplate: 'poison_needle', icon: '🔪', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'wp_iron_crit' },
  { id: 'wp_copper_speed', name: '青铜双刃', category: 'weapon', rarity: 'uncommon', setTheme: 'speed', projectileTemplate: 'ice_blade', icon: '⚔️', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'wp_iron_speed' },
  { id: 'wp_copper_skill', name: '翠绿魔杖', category: 'weapon', rarity: 'uncommon', setTheme: 'skill', projectileTemplate: 'fireball', icon: '🦯', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'wp_iron_skill' },

  // Rare (baseOwnedBonus = 0.05 * 4 = 0.20)
  { id: 'wp_iron', name: '寒铁战斧', category: 'weapon', rarity: 'rare', setTheme: 'heavy', projectileTemplate: 'sword_wave', icon: '🪓', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'wp_crystal' },
  { id: 'wp_iron_crit', name: '秘银刺剑', category: 'weapon', rarity: 'rare', setTheme: 'crit', projectileTemplate: 'ice_blade', icon: '🤺', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'wp_crystal_crit' },
  { id: 'wp_iron_speed', name: '疾风回旋刃', category: 'weapon', rarity: 'rare', setTheme: 'speed', projectileTemplate: 'poison_needle', icon: '🪃', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'wp_crystal_speed' },
  { id: 'wp_iron_skill', name: '冰霜权杖', category: 'weapon', rarity: 'rare', setTheme: 'skill', projectileTemplate: 'arcane_star', icon: '❄️', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'wp_crystal' },

  // Epic (baseOwnedBonus = 0.1375 * 4 = 0.55)
  { id: 'wp_crystal', name: '紫晶法杖', category: 'weapon', rarity: 'epic', setTheme: 'skill', projectileTemplate: 'arcane_star', icon: '🔮', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'wp_flame_skill' },
  { id: 'wp_crystal_heavy', name: '黑曜重锤', category: 'weapon', rarity: 'epic', setTheme: 'heavy', projectileTemplate: 'meteor', icon: '🔨', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'wp_flame' },
  { id: 'wp_crystal_crit', name: '暗影毒针', category: 'weapon', rarity: 'epic', setTheme: 'crit', projectileTemplate: 'poison_needle', icon: '🪡', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'wp_flame_crit' },
  { id: 'wp_crystal_speed', name: '寒冰飞刃', category: 'weapon', rarity: 'epic', setTheme: 'speed', projectileTemplate: 'ice_blade', icon: '💠', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'wp_flame_speed' },

  // Legendary (baseOwnedBonus = 0.375 * 4 = 1.50)
  { id: 'wp_flame', name: '烈焰巨剑', category: 'weapon', rarity: 'legendary', setTheme: 'heavy', projectileTemplate: 'sword_wave', icon: '🔥', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'wp_dragon' },
  { id: 'wp_flame_crit', name: '雷霆长弓', category: 'weapon', rarity: 'legendary', setTheme: 'crit', projectileTemplate: 'thunder_lance', icon: '⚡', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'wp_dragon_crit' },
  { id: 'wp_flame_speed', name: '黄金回旋镖', category: 'weapon', rarity: 'legendary', setTheme: 'speed', projectileTemplate: 'fireball', icon: '🌟', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'wp_dragon_speed' },
  { id: 'wp_flame_skill', name: '圣光激光杖', category: 'weapon', rarity: 'legendary', setTheme: 'skill', projectileTemplate: 'laser', icon: '☀️', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'wp_dragon_skill' },

  // Mythic (baseOwnedBonus = 1.125 * 4 = 4.50)
  { id: 'wp_dragon', name: '屠龙圣枪', category: 'weapon', rarity: 'mythic', setTheme: 'heavy', projectileTemplate: 'thunder_lance', icon: '🔱', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'wp_exotic' },
  { id: 'wp_dragon_crit', name: '血月镰刀', category: 'weapon', rarity: 'mythic', setTheme: 'crit', projectileTemplate: 'sword_wave', icon: '🌙', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'wp_exotic_crit' },
  { id: 'wp_dragon_speed', name: '暗影裂空刃', category: 'weapon', rarity: 'mythic', setTheme: 'speed', projectileTemplate: 'ice_blade', icon: '🗡️', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'wp_exotic_speed' },
  { id: 'wp_dragon_skill', name: '炎魔陨星杖', category: 'weapon', rarity: 'mythic', setTheme: 'skill', projectileTemplate: 'meteor', icon: '☄️', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'wp_exotic_skill' },

  // Exotic (baseOwnedBonus = 3.5 * 4 = 14.0)
  { id: 'wp_exotic', name: '星辰裁决', category: 'weapon', rarity: 'exotic', setTheme: 'heavy', projectileTemplate: 'meteor', icon: '✨', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
  { id: 'wp_exotic_crit', name: '永恒诛神剑', category: 'weapon', rarity: 'exotic', setTheme: 'crit', projectileTemplate: 'sword_wave', icon: '🌌', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
  { id: 'wp_exotic_speed', name: '光年疾风枪', category: 'weapon', rarity: 'exotic', setTheme: 'speed', projectileTemplate: 'thunder_lance', icon: '💫', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
  { id: 'wp_exotic_skill', name: '创世射线仪', category: 'weapon', rarity: 'exotic', setTheme: 'skill', projectileTemplate: 'laser', icon: '🌠', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
];

/**
 * 防具图鉴（首批扩容至 28 件：7 阶 × 4 大流派主题，100% 保留旧版 7 ID，总持有加成严格守恒 = 20.86）
 */
export const ARMOR_CATALOG: EquipItemDef[] = [
  // Common
  { id: 'ar_leaf', name: '树叶披风', category: 'armor', rarity: 'common', setTheme: 'heavy', icon: '🍃', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'ar_leather' },
  { id: 'ar_leaf_crit', name: '草编护腕', category: 'armor', rarity: 'common', setTheme: 'crit', icon: '🧤', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'ar_leather_crit' },
  { id: 'ar_leaf_speed', name: '轻羽绑腿', category: 'armor', rarity: 'common', setTheme: 'speed', icon: '🥾', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'ar_leather_speed' },
  { id: 'ar_leaf_skill', name: '布艺兜帽', category: 'armor', rarity: 'common', setTheme: 'skill', icon: '🧢', baseEquipBonus: 0.12, baseOwnedBonus: 0.0075, nextTierId: 'ar_leather_skill' },

  // Uncommon
  { id: 'ar_leather', name: '硬皮护盾', category: 'armor', rarity: 'uncommon', setTheme: 'heavy', icon: '🛡️', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'ar_steel' },
  { id: 'ar_leather_crit', name: '猎豹皮甲', category: 'armor', rarity: 'uncommon', setTheme: 'crit', icon: '🦺', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'ar_steel_crit' },
  { id: 'ar_leather_speed', name: '疾风皮靴', category: 'armor', rarity: 'uncommon', setTheme: 'speed', icon: '👟', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'ar_steel_speed' },
  { id: 'ar_leather_skill', name: '学徒法袍', category: 'armor', rarity: 'uncommon', setTheme: 'skill', icon: '🧥', baseEquipBonus: 0.32, baseOwnedBonus: 0.02, nextTierId: 'ar_steel_skill' },

  // Rare
  { id: 'ar_steel', name: '精钢圆盾', category: 'armor', rarity: 'rare', setTheme: 'heavy', icon: '⚙️', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'ar_rune_heavy' },
  { id: 'ar_steel_crit', name: '秘银轻甲', category: 'armor', rarity: 'rare', setTheme: 'crit', icon: '🥋', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'ar_rune_crit' },
  { id: 'ar_steel_speed', name: '风行斗篷', category: 'armor', rarity: 'rare', setTheme: 'speed', icon: '🧣', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'ar_rune_speed' },
  { id: 'ar_steel_skill', name: '寒冰法衣', category: 'armor', rarity: 'rare', setTheme: 'skill', icon: '👘', baseEquipBonus: 0.85, baseOwnedBonus: 0.05, nextTierId: 'ar_rune' },

  // Epic
  { id: 'ar_rune', name: '符文战甲', category: 'armor', rarity: 'epic', setTheme: 'skill', icon: '💠', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'ar_gold_skill' },
  { id: 'ar_rune_heavy', name: '黑曜重盾', category: 'armor', rarity: 'epic', setTheme: 'heavy', icon: '🪨', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'ar_gold' },
  { id: 'ar_rune_crit', name: '暗影刺客衣', category: 'armor', rarity: 'epic', setTheme: 'crit', icon: '🥷', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'ar_gold_crit' },
  { id: 'ar_rune_speed', name: '冰晶轻羽甲', category: 'armor', rarity: 'epic', setTheme: 'speed', icon: '🪽', baseEquipBonus: 2.2, baseOwnedBonus: 0.1375, nextTierId: 'ar_gold_speed' },

  // Legendary
  { id: 'ar_gold', name: '圣光金甲', category: 'armor', rarity: 'legendary', setTheme: 'heavy', icon: '👑', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'ar_phoenix' },
  { id: 'ar_gold_crit', name: '雷霆猎装', category: 'armor', rarity: 'legendary', setTheme: 'crit', icon: '⚡', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'ar_phoenix_crit' },
  { id: 'ar_gold_speed', name: '流金风衣', category: 'armor', rarity: 'legendary', setTheme: 'speed', icon: '💛', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'ar_phoenix_speed' },
  { id: 'ar_gold_skill', name: '星辉大魔袍', category: 'armor', rarity: 'legendary', setTheme: 'skill', icon: '🔮', baseEquipBonus: 6.0, baseOwnedBonus: 0.375, nextTierId: 'ar_phoenix_skill' },

  // Mythic
  { id: 'ar_phoenix', name: '不死鸟壁垒', category: 'armor', rarity: 'mythic', setTheme: 'heavy', icon: '🪽', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'ar_exotic' },
  { id: 'ar_phoenix_crit', name: '血月战衣', category: 'armor', rarity: 'mythic', setTheme: 'crit', icon: '🩸', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'ar_exotic_crit' },
  { id: 'ar_phoenix_speed', name: '裂空影甲', category: 'armor', rarity: 'mythic', setTheme: 'speed', icon: '🌪️', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'ar_exotic_speed' },
  { id: 'ar_phoenix_skill', name: '炎魔护心镜', category: 'armor', rarity: 'mythic', setTheme: 'skill', icon: '🔥', baseEquipBonus: 18, baseOwnedBonus: 1.125, nextTierId: 'ar_exotic_skill' },

  // Exotic
  { id: 'ar_exotic', name: '创世神盾', category: 'armor', rarity: 'exotic', setTheme: 'heavy', icon: '🌟', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
  { id: 'ar_exotic_crit', name: '永恒修罗甲', category: 'armor', rarity: 'exotic', setTheme: 'crit', icon: '🌌', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
  { id: 'ar_exotic_speed', name: '光年流光甲', category: 'armor', rarity: 'exotic', setTheme: 'speed', icon: '💫', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
  { id: 'ar_exotic_skill', name: '星界真理袍', category: 'armor', rarity: 'exotic', setTheme: 'skill', icon: '🌠', baseEquipBonus: 55, baseOwnedBonus: 3.5 },
];

export const ALL_EQUIPS: EquipItemDef[] = [...WEAPON_CATALOG, ...ARMOR_CATALOG];

/**
 * 主动技能图鉴（首批扩容至 18 个：6 元素 × 3 梯队，含专属特性与 Lv.20/50 觉醒，总持有加成守恒 ≈ 6.26）
 */
export const SKILL_CATALOG: SkillItemDef[] = [
  // === 物理系（3）===
  {
    id: 'barrage',
    name: '史莱姆连击',
    rarity: 'common',
    element: 'physical',
    icon: '🟢',
    desc: '极速连射 5 发追踪果冻弹',
    cooldown: 5.0,
    baseMultiplier: 1.35,
    baseOwnedAtkBonus: 0.015,
    accentColor: '#22c55e',
    signatureTrait: {
      name: '弹射果冻',
      kind: 'bounce',
      baseValue: 0.35,
      awake20Value: 0.5,
      awake50Value: 0.7,
      desc: '命中后概率弹射至相邻怪物造成 65% 伤害',
    },
    nextTierId: 'hammer_smash',
  },
  {
    id: 'hammer_smash',
    name: '巨锤重击',
    rarity: 'rare',
    element: 'physical',
    icon: '🔨',
    desc: '重锤砸地造成高额单体与溅射物理伤害',
    cooldown: 6.2,
    baseMultiplier: 2.3,
    baseOwnedAtkBonus: 0.07,
    accentColor: '#16a34a',
    signatureTrait: {
      name: '破盾震荡',
      kind: 'stun',
      baseValue: 1.2,
      awake20Value: 1.8,
      awake50Value: 2.5,
      desc: '重创并震荡减速目标，对 Boss 附加 15% 破甲',
    },
    nextTierId: 'blade_storm',
  },
  {
    id: 'blade_storm',
    name: '无双剑刃风暴',
    rarity: 'legendary',
    element: 'physical',
    icon: '🌪️',
    desc: '召唤高速旋转剑气席卷全场敌人',
    cooldown: 8.0,
    baseMultiplier: 3.1,
    baseOwnedAtkBonus: 0.35,
    accentColor: '#15803d',
    signatureTrait: {
      name: '嗜血斩击',
      kind: 'lifesteal',
      baseValue: 0.06,
      awake20Value: 0.1,
      awake50Value: 0.15,
      desc: '命中回复自身最大生命百分比',
    },
  },

  // === 剧毒系（3）===
  {
    id: 'poison',
    name: '剧毒沼泽',
    rarity: 'uncommon',
    element: 'poison',
    icon: '☠️',
    desc: '召唤剧毒法阵腐蚀全场怪物',
    cooldown: 6.0,
    baseMultiplier: 1.75,
    baseOwnedAtkBonus: 0.03,
    accentColor: '#a3e635',
    signatureTrait: {
      name: '腐蚀破甲',
      kind: 'armor_break',
      baseValue: 0.2,
      awake20Value: 0.3,
      awake50Value: 0.42,
      desc: '命中敌人受到的最终伤害提升（持续 4 秒）',
    },
    nextTierId: 'venom_dart',
  },
  {
    id: 'venom_dart',
    name: '瘟疫蔓延',
    rarity: 'epic',
    element: 'poison',
    icon: '🧪',
    desc: '释放传染性剧毒云雾持续侵蚀敌群',
    cooldown: 6.8,
    baseMultiplier: 2.55,
    baseOwnedAtkBonus: 0.18,
    accentColor: '#84cc16',
    signatureTrait: {
      name: '死亡传染',
      kind: 'spread',
      baseValue: 0.55,
      awake20Value: 0.75,
      awake50Value: 1.0,
      desc: '若击杀目标，向血量最高目标追加额外毒爆',
    },
    nextTierId: 'abyss_plague',
  },
  {
    id: 'abyss_plague',
    name: '深渊蚀骨毒潮',
    rarity: 'mythic',
    element: 'poison',
    icon: '🦠',
    desc: '召唤深渊毒浪吞噬战场并大幅削弱防御',
    cooldown: 8.2,
    baseMultiplier: 3.6,
    baseOwnedAtkBonus: 0.85,
    accentColor: '#65a30d',
    signatureTrait: {
      name: '深渊溶甲',
      kind: 'armor_break',
      baseValue: 0.3,
      awake20Value: 0.42,
      awake50Value: 0.55,
      desc: '对全场施加高额易伤印记',
    },
  },

  // === 雷霆系（3）===
  {
    id: 'lightning',
    name: '连锁闪电',
    rarity: 'rare',
    element: 'thunder',
    icon: '⚡',
    desc: '高能电弧在全体怪物间跳跃劈落',
    cooldown: 5.6,
    baseMultiplier: 2.2,
    baseOwnedAtkBonus: 0.07,
    accentColor: '#38bdf8',
    signatureTrait: {
      name: '高压过载',
      kind: 'bounce',
      baseValue: 0.15,
      awake20Value: 0.25,
      awake50Value: 0.38,
      desc: '每次弹跳递增伤害，末跳必暴击',
    },
    nextTierId: 'thunder_array',
  },
  {
    id: 'thunder_array',
    name: '九霄天雷阵',
    rarity: 'legendary',
    element: 'thunder',
    icon: '🌩️',
    desc: '降下密集雷阵轰击全场并强化感电',
    cooldown: 7.4,
    baseMultiplier: 3.15,
    baseOwnedAtkBonus: 0.35,
    accentColor: '#eab308',
    signatureTrait: {
      name: '引雷导体',
      kind: 'armor_break',
      baseValue: 0.22,
      awake20Value: 0.32,
      awake50Value: 0.45,
      desc: '雷击附加感电易伤，大幅放大后续伤害',
    },
    nextTierId: 'zeus_judgment',
  },
  {
    id: 'zeus_judgment',
    name: '苍穹雷神裁决',
    rarity: 'exotic',
    element: 'thunder',
    icon: '🔱',
    desc: '召唤创世雷枪贯穿天地造成毁灭雷伤',
    cooldown: 8.8,
    baseMultiplier: 4.5,
    baseOwnedAtkBonus: 1.2,
    accentColor: '#facc15',
    signatureTrait: {
      name: '雷神余威',
      kind: 'double_cast',
      baseValue: 0.35,
      awake20Value: 0.5,
      awake50Value: 0.65,
      desc: '有概率以 60% 威力追加第二道裁决天雷',
    },
  },

  // === 寒冰系（3）===
  {
    id: 'ice_shard',
    name: '寒冰箭雨',
    rarity: 'uncommon',
    element: 'ice',
    icon: '🧊',
    desc: '齐射冰棱穿透前排怪物并减速',
    cooldown: 5.4,
    baseMultiplier: 1.65,
    baseOwnedAtkBonus: 0.03,
    accentColor: '#7dd3fc',
    signatureTrait: {
      name: '霜寒侵袭',
      kind: 'stun',
      baseValue: 2.0,
      awake20Value: 2.8,
      awake50Value: 3.5,
      desc: '冻结减速敌军推进速度',
    },
    nextTierId: 'frost',
  },
  {
    id: 'frost',
    name: '冰霜新星',
    rarity: 'epic',
    element: 'ice',
    icon: '❄️',
    desc: '破土冰晶尖刺重创并冻结全场',
    cooldown: 7.5,
    baseMultiplier: 2.7,
    baseOwnedAtkBonus: 0.18,
    accentColor: '#67e8f9',
    signatureTrait: {
      name: '极寒碎冰',
      kind: 'spread',
      baseValue: 0.5,
      awake20Value: 0.7,
      awake50Value: 0.95,
      desc: '击杀冰冻怪引发冰屑二次溅射',
    },
    nextTierId: 'absolute_zero',
  },
  {
    id: 'absolute_zero',
    name: '绝对零度',
    rarity: 'mythic',
    element: 'ice',
    icon: '🏔️',
    desc: '瞬间冰封时空对全场造成极寒重创',
    cooldown: 8.5,
    baseMultiplier: 3.7,
    baseOwnedAtkBonus: 0.85,
    accentColor: '#06b6d4',
    signatureTrait: {
      name: '时间凝滞',
      kind: 'stun',
      baseValue: 3.2,
      awake20Value: 4.0,
      awake50Value: 5.0,
      desc: '长时间冻结并大幅放缓 Boss 攻击节奏',
    },
  },

  // === 奥术系（3）===
  {
    id: 'arcane_bolt',
    name: '奥术飞弹',
    rarity: 'common',
    element: 'arcane',
    icon: '🔮',
    desc: '发射追踪秘法弹幕打击敌人',
    cooldown: 4.8,
    baseMultiplier: 1.4,
    baseOwnedAtkBonus: 0.015,
    accentColor: '#c084fc',
    signatureTrait: {
      name: '秘法回流',
      kind: 'cd_refund',
      baseValue: 0.3,
      awake20Value: 0.45,
      awake50Value: 0.65,
      desc: '每命中 1 只怪返还固定秒数冷却',
    },
    nextTierId: 'rage',
  },
  {
    id: 'rage',
    name: '狂暴光环',
    rarity: 'legendary',
    element: 'arcane',
    icon: '💢',
    desc: '5 秒内攻速 +45%、暴击率 +20%',
    cooldown: 10.5,
    baseMultiplier: 1.2,
    baseOwnedAtkBonus: 0.35,
    accentColor: '#f43f5e',
    signatureTrait: {
      name: '魔力回流',
      kind: 'crit_cd_reduce',
      baseValue: 0.25,
      awake20Value: 0.35,
      awake50Value: 0.5,
      desc: '狂暴期间普攻暴击缩减其他技能冷却',
    },
    nextTierId: 'time_mirror',
  },
  {
    id: 'time_mirror',
    name: '时空镜像',
    rarity: 'exotic',
    element: 'arcane',
    icon: '⏳',
    desc: '释放星界秘法波并使下一主动技能双影施法',
    cooldown: 9.0,
    baseMultiplier: 3.8,
    baseOwnedAtkBonus: 1.1,
    accentColor: '#a855f7',
    signatureTrait: {
      name: '双影施法',
      kind: 'double_cast',
      baseValue: 0.75,
      awake20Value: 0.9,
      awake50Value: 1.1,
      desc: '立刻以高威力免费复刻 1 次范围奥术冲击',
    },
  },

  // === 火焰系（3）===
  {
    id: 'fire_ring',
    name: '爆裂火环',
    rarity: 'rare',
    element: 'fire',
    icon: '🔥',
    desc: '扩散灼热火环灼烧所有接近的怪物',
    cooldown: 5.8,
    baseMultiplier: 2.1,
    baseOwnedAtkBonus: 0.07,
    accentColor: '#fb923c',
    signatureTrait: {
      name: '热量过载',
      kind: 'cd_refund',
      baseValue: 0.4,
      awake20Value: 0.55,
      awake50Value: 0.75,
      desc: '每命中 1 只怪返还冷却时间',
    },
    nextTierId: 'dragon_breath',
  },
  {
    id: 'dragon_breath',
    name: '炎龙吐息',
    rarity: 'epic',
    element: 'fire',
    icon: '🐉',
    desc: '喷吐炽烈龙息横扫敌阵造成持续灼烧',
    cooldown: 7.0,
    baseMultiplier: 2.8,
    baseOwnedAtkBonus: 0.18,
    accentColor: '#f97316',
    signatureTrait: {
      name: '龙炎灼烧',
      kind: 'burn_zone',
      baseValue: 0.35,
      awake20Value: 0.5,
      awake50Value: 0.7,
      desc: '附加持续焦土额外灼烧伤害',
    },
    nextTierId: 'meteor',
  },
  {
    id: 'meteor',
    name: '陨石火雨',
    rarity: 'mythic',
    element: 'fire',
    icon: '☄️',
    desc: '召唤燃烧陨石轰炸敌阵造成毁灭伤害',
    cooldown: 7.5,
    baseMultiplier: 3.8,
    baseOwnedAtkBonus: 0.85,
    accentColor: '#ea580c',
    signatureTrait: {
      name: '余烬焦土',
      kind: 'burn_zone',
      baseValue: 0.45,
      awake20Value: 0.65,
      awake50Value: 0.9,
      desc: '砸落点残留焦土造成额外范围灼烧',
    },
  },
];

/**
 * 萌宠同伴图鉴（首批扩容至 18 只：6 种族 × 3 梯队，100% 保留旧版 5 ID，携带固定天生趣味性格）
 */
export const COMPANION_CATALOG: CompanionItemDef[] = [
  // === 飞禽（3）===
  {
    id: 'chicken',
    name: '雷鸣小鸡',
    rarity: 'common',
    race: 'bird',
    personality: 'hothead',
    icon: '🐤',
    attackInterval: 1.15,
    baseDamageMult: 0.28,
    baseOwnedAtkBonus: 0.012,
    projectileColor: 0xfacc15,
    bodyColor: 0xfde047,
    spriteAsset: '/assets/comp-chicken.png',
    nextTierId: 'owl',
  },
  {
    id: 'owl',
    name: '秘法雪鸮',
    rarity: 'epic',
    race: 'bird',
    personality: 'copycat',
    icon: '🦉',
    attackInterval: 1.05,
    baseDamageMult: 0.68,
    baseOwnedAtkBonus: 0.14,
    projectileColor: 0x38bdf8,
    bodyColor: 0x93c5fd,
    spriteAsset: '/assets/comp-owl.png',
    nextTierId: 'phoenix_chick',
  },
  {
    id: 'phoenix_chick',
    name: '雷神金凤',
    rarity: 'mythic',
    race: 'bird',
    personality: 'spotlight',
    icon: '🦅',
    attackInterval: 0.95,
    baseDamageMult: 1.35,
    baseOwnedAtkBonus: 0.55,
    projectileColor: 0xf59e0b,
    bodyColor: 0xfbbf24,
  },

  // === 爬虫（3）===
  {
    id: 'snail',
    name: '剧毒蜗牛',
    rarity: 'uncommon',
    race: 'reptile',
    personality: 'miser',
    icon: '🐌',
    attackInterval: 1.65,
    baseDamageMult: 0.45,
    baseOwnedAtkBonus: 0.025,
    projectileColor: 0xa3e635,
    bodyColor: 0x84cc16,
    spriteAsset: '/assets/comp-snail.png',
    nextTierId: 'sand_scorpion',
  },
  {
    id: 'sand_scorpion',
    name: '赤尾毒蝎',
    rarity: 'rare',
    race: 'reptile',
    personality: 'hunter',
    icon: '🦂',
    attackInterval: 1.2,
    baseDamageMult: 0.56,
    baseOwnedAtkBonus: 0.06,
    projectileColor: 0xf97316,
    bodyColor: 0xea580c,
    nextTierId: 'jade_serpent',
  },
  {
    id: 'jade_serpent',
    name: '翡翠灵蟒',
    rarity: 'legendary',
    race: 'reptile',
    personality: 'hunter',
    icon: '🐍',
    attackInterval: 1.05,
    baseDamageMult: 0.95,
    baseOwnedAtkBonus: 0.35,
    projectileColor: 0x10b981,
    bodyColor: 0x059669,
  },

  // === 两栖（3）===
  {
    id: 'tadpole_scout',
    name: '泡泡蝌蚪',
    rarity: 'common',
    race: 'amphibian',
    personality: 'miser',
    icon: '🫧',
    attackInterval: 1.25,
    baseDamageMult: 0.26,
    baseOwnedAtkBonus: 0.012,
    projectileColor: 0x38bdf8,
    bodyColor: 0x0ea5e9,
    nextTierId: 'frog',
  },
  {
    id: 'frog',
    name: '翡翠战蛙',
    rarity: 'rare',
    race: 'amphibian',
    personality: 'guardian',
    icon: '🐸',
    attackInterval: 1.0,
    baseDamageMult: 0.48,
    baseOwnedAtkBonus: 0.06,
    projectileColor: 0x34d399,
    bodyColor: 0x10b981,
    spriteAsset: '/assets/comp-frog.png',
    nextTierId: 'abyss_toad',
  },
  {
    id: 'abyss_toad',
    name: '深海晶蟾',
    rarity: 'legendary',
    race: 'amphibian',
    personality: 'miser',
    icon: '🦎',
    attackInterval: 1.15,
    baseDamageMult: 0.92,
    baseOwnedAtkBonus: 0.35,
    projectileColor: 0x06b6d4,
    bodyColor: 0x0891b2,
  },

  // === 灵兽（3）===
  {
    id: 'forest_fox',
    name: '灵尾小狐',
    rarity: 'uncommon',
    race: 'beast',
    personality: 'spotlight',
    icon: '🦊',
    attackInterval: 1.1,
    baseDamageMult: 0.38,
    baseOwnedAtkBonus: 0.025,
    projectileColor: 0xfb923c,
    bodyColor: 0xf97316,
    nextTierId: 'frost_wolf',
  },
  {
    id: 'frost_wolf',
    name: '霜牙战狼',
    rarity: 'epic',
    race: 'beast',
    personality: 'hothead',
    icon: '🐺',
    attackInterval: 0.98,
    baseDamageMult: 0.72,
    baseOwnedAtkBonus: 0.14,
    projectileColor: 0x60a5fa,
    bodyColor: 0x3b82f6,
    nextTierId: 'celestial_tiger',
  },
  {
    id: 'celestial_tiger',
    name: '白虎圣兽',
    rarity: 'mythic',
    race: 'beast',
    personality: 'spotlight',
    icon: '🐯',
    attackInterval: 0.92,
    baseDamageMult: 1.4,
    baseOwnedAtkBonus: 0.55,
    projectileColor: 0xfde047,
    bodyColor: 0xeab308,
  },

  // === 龙族（3）===
  {
    id: 'whelp_green',
    name: '幼绿龙崽',
    rarity: 'rare',
    race: 'dragon',
    personality: 'hothead',
    icon: '🦖',
    attackInterval: 1.25,
    baseDamageMult: 0.54,
    baseOwnedAtkBonus: 0.06,
    projectileColor: 0x4ade80,
    bodyColor: 0x22c55e,
    nextTierId: 'dragon',
  },
  {
    id: 'dragon',
    name: '赤焰小龙',
    rarity: 'legendary',
    race: 'dragon',
    personality: 'hunter',
    icon: '🐉',
    attackInterval: 1.25,
    baseDamageMult: 0.98,
    baseOwnedAtkBonus: 0.35,
    projectileColor: 0xf97316,
    bodyColor: 0xef4444,
    spriteAsset: '/assets/comp-dragon.png',
    nextTierId: 'star_dragon',
  },
  {
    id: 'star_dragon',
    name: '星穹古龙',
    rarity: 'exotic',
    race: 'dragon',
    personality: 'copycat',
    icon: '🐲',
    attackInterval: 1.0,
    baseDamageMult: 1.85,
    baseOwnedAtkBonus: 0.95,
    projectileColor: 0xeab308,
    bodyColor: 0xf59e0b,
  },

  // === 幻灵（3）===
  {
    id: 'wisp_sprite',
    name: '萤火星灵',
    rarity: 'uncommon',
    race: 'spirit',
    personality: 'copycat',
    icon: '✨',
    attackInterval: 1.15,
    baseDamageMult: 0.36,
    baseOwnedAtkBonus: 0.025,
    projectileColor: 0xc084fc,
    bodyColor: 0xa855f7,
    nextTierId: 'void_cat',
  },
  {
    id: 'void_cat',
    name: '虚空灵猫',
    rarity: 'epic',
    race: 'spirit',
    personality: 'guardian',
    icon: '🐈‍⬛',
    attackInterval: 1.0,
    baseDamageMult: 0.7,
    baseOwnedAtkBonus: 0.14,
    projectileColor: 0x818cf8,
    bodyColor: 0x6366f1,
    nextTierId: 'chrono_spirit',
  },
  {
    id: 'chrono_spirit',
    name: '时序圣灵',
    rarity: 'exotic',
    race: 'spirit',
    personality: 'copycat',
    icon: '🌟',
    attackInterval: 0.9,
    baseDamageMult: 1.8,
    baseOwnedAtkBonus: 0.95,
    projectileColor: 0xf43f5e,
    bodyColor: 0xec4899,
  },
];

export const MAX_SKILL_SLOTS = 6;
export const MAX_COMPANION_SLOTS = 5;

export const GACHA_COST_11 = 500;
export const GACHA_COST_35 = 1500;

/**
 * 卡池等级 Lv.1 ~ Lv.10 对应的品质权重表（每级大幅提升高阶出率）
 */
export const GACHA_LEVEL_WEIGHTS: Record<number, Record<RarityId, number>> = {
  1: { common: 78, uncommon: 20, rare: 2, epic: 0, legendary: 0, mythic: 0, exotic: 0 },
  2: { common: 60, uncommon: 30, rare: 9, epic: 1, legendary: 0, mythic: 0, exotic: 0 },
  3: { common: 45, uncommon: 35, rare: 16, epic: 3.8, legendary: 0.2, mythic: 0, exotic: 0 },
  4: { common: 34, uncommon: 34, rare: 23, epic: 8, legendary: 1, mythic: 0, exotic: 0 },
  5: { common: 25, uncommon: 30, rare: 27, epic: 14, legendary: 3.5, mythic: 0.5, exotic: 0 },
  6: { common: 18, uncommon: 25, rare: 28, epic: 20, legendary: 7.5, mythic: 1.5, exotic: 0 },
  7: { common: 12, uncommon: 20, rare: 26, epic: 25, legendary: 13, mythic: 3.8, exotic: 0.2 },
  8: { common: 8, uncommon: 15, rare: 23, epic: 27, legendary: 18, mythic: 8, exotic: 1 },
  9: { common: 5, uncommon: 11, rare: 19, epic: 26, legendary: 23, mythic: 13, exotic: 3 },
  10: { common: 3, uncommon: 8, rare: 15, epic: 24, legendary: 26, mythic: 18, exotic: 6 },
};

export function getGachaExpRequired(level: number): number {
  return Math.floor(25 * Math.pow(1.65, level - 1));
}
