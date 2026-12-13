export type RarityId = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'exotic';

export type PoolType = 'equip' | 'skill' | 'companion';
export type ItemCategory = 'weapon' | 'armor' | 'skill' | 'companion';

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
    color: '#f97316',
    bg: '#ffedd5',
    border: '#f97316',
    glow: 'rgba(249,115,22,0.6)',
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
    name: '异界',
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
  icon: string;
  baseEquipBonus: number; // 例如 0.25 = +25%
  baseOwnedBonus: number; // 例如 0.08 = +8%
  nextTierId?: string;
}

export type SkillId = 'meteor' | 'lightning' | 'frost' | 'barrage' | 'rage' | 'poison';

export interface SkillItemDef {
  id: SkillId;
  name: string;
  rarity: RarityId;
  icon: string;
  desc: string;
  cooldown: number;
  baseMultiplier: number;
  baseOwnedAtkBonus: number;
  accentColor: string;
  nextTierId?: SkillId;
}

export type CompanionId = 'chicken' | 'snail' | 'frog' | 'owl' | 'dragon';

export interface CompanionItemDef {
  id: CompanionId;
  name: string;
  rarity: RarityId;
  icon: string;
  attackInterval: number;
  baseDamageMult: number;
  baseOwnedAtkBonus: number;
  projectileColor: number;
  bodyColor: number;
  spriteAsset?: string;
  nextTierId?: CompanionId;
}

export const WEAPON_CATALOG: EquipItemDef[] = [
  { id: 'wp_wood', name: '木质短棒', category: 'weapon', rarity: 'common', icon: '🪵', baseEquipBonus: 0.12, baseOwnedBonus: 0.03, nextTierId: 'wp_copper' },
  { id: 'wp_copper', name: '青铜短剑', category: 'weapon', rarity: 'uncommon', icon: '🗡️', baseEquipBonus: 0.32, baseOwnedBonus: 0.08, nextTierId: 'wp_iron' },
  { id: 'wp_iron', name: '寒铁战斧', category: 'weapon', rarity: 'rare', icon: '🪓', baseEquipBonus: 0.85, baseOwnedBonus: 0.2, nextTierId: 'wp_crystal' },
  { id: 'wp_crystal', name: '紫晶法杖', category: 'weapon', rarity: 'epic', icon: '🔮', baseEquipBonus: 2.2, baseOwnedBonus: 0.55, nextTierId: 'wp_flame' },
  { id: 'wp_flame', name: '烈焰巨剑', category: 'weapon', rarity: 'legendary', icon: '🔥', baseEquipBonus: 6.0, baseOwnedBonus: 1.5, nextTierId: 'wp_dragon' },
  { id: 'wp_dragon', name: '屠龙圣枪', category: 'weapon', rarity: 'mythic', icon: '🔱', baseEquipBonus: 18, baseOwnedBonus: 4.5, nextTierId: 'wp_exotic' },
  { id: 'wp_exotic', name: '星辰裁决', category: 'weapon', rarity: 'exotic', icon: '✨', baseEquipBonus: 55, baseOwnedBonus: 14 },
];

export const ARMOR_CATALOG: EquipItemDef[] = [
  { id: 'ar_leaf', name: '树叶披风', category: 'armor', rarity: 'common', icon: '🍃', baseEquipBonus: 0.12, baseOwnedBonus: 0.03, nextTierId: 'ar_leather' },
  { id: 'ar_leather', name: '硬皮护盾', category: 'armor', rarity: 'uncommon', icon: '🛡️', baseEquipBonus: 0.32, baseOwnedBonus: 0.08, nextTierId: 'ar_steel' },
  { id: 'ar_steel', name: '精钢圆盾', category: 'armor', rarity: 'rare', icon: '⚙️', baseEquipBonus: 0.85, baseOwnedBonus: 0.2, nextTierId: 'ar_rune' },
  { id: 'ar_rune', name: '符文战甲', category: 'armor', rarity: 'epic', icon: '💠', baseEquipBonus: 2.2, baseOwnedBonus: 0.55, nextTierId: 'ar_gold' },
  { id: 'ar_gold', name: '圣光金甲', category: 'armor', rarity: 'legendary', icon: '👑', baseEquipBonus: 6.0, baseOwnedBonus: 1.5, nextTierId: 'ar_phoenix' },
  { id: 'ar_phoenix', name: '不死鸟壁垒', category: 'armor', rarity: 'mythic', icon: '🪽', baseEquipBonus: 18, baseOwnedBonus: 4.5, nextTierId: 'ar_exotic' },
  { id: 'ar_exotic', name: '创世神盾', category: 'armor', rarity: 'exotic', icon: '🌟', baseEquipBonus: 55, baseOwnedBonus: 14 },
];

export const ALL_EQUIPS: EquipItemDef[] = [...WEAPON_CATALOG, ...ARMOR_CATALOG];

export const SKILL_CATALOG: SkillItemDef[] = [
  {
    id: 'barrage',
    name: '史莱姆连击',
    rarity: 'common',
    icon: '🟢',
    desc: '极速连射 5 发追踪果冻弹',
    cooldown: 5.0,
    baseMultiplier: 1.35,
    baseOwnedAtkBonus: 0.03,
    accentColor: '#22c55e',
    nextTierId: 'poison',
  },
  {
    id: 'poison',
    name: '剧毒沼泽',
    rarity: 'uncommon',
    icon: '☠️',
    desc: '召唤剧毒法阵腐蚀全场怪物',
    cooldown: 6.0,
    baseMultiplier: 1.75,
    baseOwnedAtkBonus: 0.08,
    accentColor: '#a3e635',
    nextTierId: 'lightning',
  },
  {
    id: 'lightning',
    name: '连锁闪电',
    rarity: 'rare',
    icon: '⚡',
    desc: '高能电弧在全体怪物间跳跃劈落',
    cooldown: 5.6,
    baseMultiplier: 2.2,
    baseOwnedAtkBonus: 0.2,
    accentColor: '#38bdf8',
    nextTierId: 'frost',
  },
  {
    id: 'frost',
    name: '冰霜新星',
    rarity: 'epic',
    icon: '❄️',
    desc: '破土冰晶尖刺重创并冻结全场',
    cooldown: 7.5,
    baseMultiplier: 2.7,
    baseOwnedAtkBonus: 0.55,
    accentColor: '#67e8f9',
    nextTierId: 'rage',
  },
  {
    id: 'rage',
    name: '狂暴光环',
    rarity: 'legendary',
    icon: '💢',
    desc: '5 秒内攻速 +45%、暴击率 +20%',
    cooldown: 10.5,
    baseMultiplier: 1.2,
    baseOwnedAtkBonus: 1.4,
    accentColor: '#f43f5e',
    nextTierId: 'meteor',
  },
  {
    id: 'meteor',
    name: '陨石火雨',
    rarity: 'mythic',
    icon: '☄️',
    desc: '召唤燃烧陨石轰炸敌阵造成毁灭伤害',
    cooldown: 7.5,
    baseMultiplier: 3.8,
    baseOwnedAtkBonus: 4.0,
    accentColor: '#f97316',
  },
];

export const COMPANION_CATALOG: CompanionItemDef[] = [
  {
    id: 'chicken',
    name: '雷鸣小鸡',
    rarity: 'common',
    icon: '🐤',
    attackInterval: 1.15,
    baseDamageMult: 0.28,
    baseOwnedAtkBonus: 0.03,
    projectileColor: 0xfacc15,
    bodyColor: 0xfde047,
    spriteAsset: '/assets/comp-chicken.png',
    nextTierId: 'snail',
  },
  {
    id: 'snail',
    name: '剧毒蜗牛',
    rarity: 'uncommon',
    icon: '🐌',
    attackInterval: 1.65,
    baseDamageMult: 0.45,
    baseOwnedAtkBonus: 0.08,
    projectileColor: 0xa3e635,
    bodyColor: 0x84cc16,
    spriteAsset: '/assets/comp-snail.png',
    nextTierId: 'frog',
  },
  {
    id: 'frog',
    name: '翡翠战蛙',
    rarity: 'rare',
    icon: '🐸',
    attackInterval: 1.0,
    baseDamageMult: 0.48,
    baseOwnedAtkBonus: 0.2,
    projectileColor: 0x34d399,
    bodyColor: 0x10b981,
    spriteAsset: '/assets/comp-frog.png',
    nextTierId: 'owl',
  },
  {
    id: 'owl',
    name: '秘法雪鸮',
    rarity: 'epic',
    icon: '🦉',
    attackInterval: 1.05,
    baseDamageMult: 0.68,
    baseOwnedAtkBonus: 0.55,
    projectileColor: 0x38bdf8,
    bodyColor: 0x93c5fd,
    spriteAsset: '/assets/comp-owl.png',
    nextTierId: 'dragon',
  },
  {
    id: 'dragon',
    name: '赤焰小龙',
    rarity: 'legendary',
    icon: '🐉',
    attackInterval: 1.25,
    baseDamageMult: 0.98,
    baseOwnedAtkBonus: 1.5,
    projectileColor: 0xf97316,
    bodyColor: 0xef4444,
    spriteAsset: '/assets/comp-dragon.png',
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
