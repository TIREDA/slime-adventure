export type RelicSlotId = 'coin' | 'mask' | 'necklace' | 'feather' | 'book' | 'statue' | 'chalice';
export type RelicBaseGrade = 'rare' | 'epic' | 'legendary';
export type RelicGrade = RelicBaseGrade | 'mythic';

export interface RelicSecondaryEffect {
  type: 'atk' | 'skillCdr' | 'regen' | 'compAspd' | 'ultDmg';
  val: number;
}

export interface RelicDef {
  id: string;
  slot: RelicSlotId;
  slotName: string;
  grade: RelicBaseGrade;
  name: string;
  icon: string;
  desc: string;
  unlockForks: number;
  baseOwnedAtk: number;
  effectType: 'atk' | 'gold' | 'skillDmg' | 'critDmg' | 'aspd' | 'hp' | 'compDmg' | 'bossDmg' | 'critRate';
  baseEffectVal: number;
  secondaryEffect?: RelicSecondaryEffect;
}

export const RELIC_GRADE_META: Record<RelicGrade, { label: string; color: string }> = {
  rare: { label: '稀有', color: '#0ea5e9' },
  epic: { label: '史诗', color: '#a855f7' },
  legendary: { label: '传说', color: '#f59e0b' },
  mythic: { label: '神话红', color: '#f43f5e' },
};

const RELIC_GRADE_ORDER: RelicGrade[] = ['rare', 'epic', 'legendary', 'mythic'];

export function getRelicEvolutionMeta(def: RelicDef, level: number): {
  grade: RelicGrade;
  label: string;
  color: string;
  ownedMult: number;
  tier: number;
} {
  const baseIdx = RELIC_GRADE_ORDER.indexOf(def.grade);
  const tier = level >= 100 ? 3 : level >= 50 ? 2 : level >= 20 ? 1 : 0;
  const grade: RelicGrade = level >= 100 ? 'mythic' : RELIC_GRADE_ORDER[Math.min(3, baseIdx + tier)];
  const ownedMult = tier === 0 ? 1 : tier === 1 ? 1.25 : tier === 2 ? 1.6 : 2.2;
  return {
    grade,
    label: RELIC_GRADE_META[grade].label,
    color: RELIC_GRADE_META[grade].color,
    ownedMult,
    tier,
  };
}

export const RELIC_SLOTS: Array<{ id: RelicSlotId; name: string }> = [
  { id: 'coin', name: '硬币' },
  { id: 'mask', name: '面具' },
  { id: 'necklace', name: '项链' },
  { id: 'feather', name: '羽毛' },
  { id: 'book', name: '魔典' },
  { id: 'statue', name: '雕像' },
  { id: 'chalice', name: '圣杯' },
];

export const RELIC_CATALOG: RelicDef[] = [
  // 1. 硬币槽
  { id: 'rel_coin_atk', slot: 'coin', slotName: '硬币', grade: 'rare', name: '古代金币', icon: '🪙', desc: '攻击力大幅提升', unlockForks: 15, baseOwnedAtk: 0.12, effectType: 'atk', baseEffectVal: 0.45 },
  { id: 'rel_coin_gold', slot: 'coin', slotName: '硬币', grade: 'epic', name: '黄金软垫', icon: '🧈', desc: '金币掉落大幅提升', unlockForks: 20, baseOwnedAtk: 0.14, effectType: 'gold', baseEffectVal: 0.65 },
  { id: 'rel_coin_dice', slot: 'coin', slotName: '硬币', grade: 'legendary', name: '幸运骰子', icon: '🎲', desc: '暴击率与攻击力双重提升', unlockForks: 45, baseOwnedAtk: 0.24, effectType: 'critRate', baseEffectVal: 0.12, secondaryEffect: { type: 'atk', val: 0.55 } },
  // 2. 面具槽
  { id: 'rel_mask_skill', slot: 'mask', slotName: '面具', grade: 'rare', name: '史莱姆面具', icon: '🎭', desc: '主动技能伤害提升', unlockForks: 25, baseOwnedAtk: 0.18, effectType: 'skillDmg', baseEffectVal: 0.55 },
  { id: 'rel_mask_crit', slot: 'mask', slotName: '面具', grade: 'epic', name: '狂战面具', icon: '👹', desc: '暴击伤害大幅提升', unlockForks: 30, baseOwnedAtk: 0.2, effectType: 'critDmg', baseEffectVal: 0.7 },
  { id: 'rel_mask_phantom', slot: 'mask', slotName: '面具', grade: 'legendary', name: '幻影假面', icon: '🥷', desc: '技能伤大幅提升并缩短技能冷却', unlockForks: 55, baseOwnedAtk: 0.35, effectType: 'skillDmg', baseEffectVal: 0.85, secondaryEffect: { type: 'skillCdr', val: 0.08 } },
  // 3. 项链槽
  { id: 'rel_neck_hp', slot: 'necklace', slotName: '项链', grade: 'rare', name: '翡翠护符', icon: '🟢', desc: '最大生命大幅提升', unlockForks: 35, baseOwnedAtk: 0.24, effectType: 'hp', baseEffectVal: 0.8 },
  { id: 'rel_neck_aspd', slot: 'necklace', slotName: '项链', grade: 'epic', name: '红宝石项链', icon: '📿', desc: '攻击速度显著提升', unlockForks: 35, baseOwnedAtk: 0.24, effectType: 'aspd', baseEffectVal: 0.25 },
  { id: 'rel_neck_blood', slot: 'necklace', slotName: '项链', grade: 'legendary', name: '鲜血吊坠', icon: '🩸', desc: '生命上限提升并强化续航回血', unlockForks: 60, baseOwnedAtk: 0.4, effectType: 'hp', baseEffectVal: 1.1, secondaryEffect: { type: 'regen', val: 0.015 } },
  // 4. 羽毛槽
  { id: 'rel_feath_comp', slot: 'feather', slotName: '羽毛', grade: 'rare', name: '天使之羽', icon: '🪶', desc: '全部同伴伤害提升', unlockForks: 45, baseOwnedAtk: 0.32, effectType: 'compDmg', baseEffectVal: 0.65 },
  { id: 'rel_feath_crit', slot: 'feather', slotName: '羽毛', grade: 'epic', name: '疾风圣羽', icon: '🌪️', desc: '暴击率额外提升', unlockForks: 50, baseOwnedAtk: 0.32, effectType: 'critRate', baseEffectVal: 0.15 },
  { id: 'rel_feath_thunder', slot: 'feather', slotName: '羽毛', grade: 'legendary', name: '雷鸟尾羽', icon: '⚡', desc: '同伴伤害与同伴攻速双增幅', unlockForks: 75, baseOwnedAtk: 0.5, effectType: 'compDmg', baseEffectVal: 0.95, secondaryEffect: { type: 'compAspd', val: 0.15 } },
  // 5. 魔典槽
  { id: 'rel_book_atk', slot: 'book', slotName: '魔典', grade: 'rare', name: '学者笔记', icon: '📘', desc: '全局攻击力提升', unlockForks: 60, baseOwnedAtk: 0.45, effectType: 'atk', baseEffectVal: 0.65 },
  { id: 'rel_book_boss', slot: 'book', slotName: '魔典', grade: 'epic', name: '禁忌魔典', icon: '📕', desc: '对 Boss 伤害提升', unlockForks: 60, baseOwnedAtk: 0.45, effectType: 'bossDmg', baseEffectVal: 0.7 },
  { id: 'rel_book_element', slot: 'book', slotName: '魔典', grade: 'legendary', name: '元素法典', icon: '📗', desc: '全元素主动技能威力暴增', unlockForks: 90, baseOwnedAtk: 0.65, effectType: 'skillDmg', baseEffectVal: 1.0 },
  // 6. 雕像槽
  { id: 'rel_stat_comp', slot: 'statue', slotName: '雕像', grade: 'rare', name: '小鸡雕像', icon: '🗿', desc: '同伴伤害巨幅提升', unlockForks: 80, baseOwnedAtk: 0.65, effectType: 'compDmg', baseEffectVal: 0.9 },
  { id: 'rel_stat_skill', slot: 'statue', slotName: '雕像', grade: 'epic', name: '巨龙雕像', icon: '🐲', desc: '技能威力巨幅提升', unlockForks: 80, baseOwnedAtk: 0.65, effectType: 'skillDmg', baseEffectVal: 0.9 },
  { id: 'rel_stat_slime', slot: 'statue', slotName: '雕像', grade: 'legendary', name: '史莱姆神像', icon: '👑', desc: '史莱姆大招威力与攻击大幅提升', unlockForks: 110, baseOwnedAtk: 0.9, effectType: 'atk', baseEffectVal: 1.0, secondaryEffect: { type: 'ultDmg', val: 0.45 } },
  // 7. 圣杯槽
  { id: 'rel_chal_atk', slot: 'chalice', slotName: '圣杯', grade: 'rare', name: '烈焰圣杯', icon: '🏆', desc: '终极攻击力倍增', unlockForks: 110, baseOwnedAtk: 1.0, effectType: 'atk', baseEffectVal: 1.2 },
  { id: 'rel_chal_gold', slot: 'chalice', slotName: '圣杯', grade: 'epic', name: '创世圣杯', icon: '🥂', desc: '终极金币产出倍增', unlockForks: 110, baseOwnedAtk: 1.0, effectType: 'gold', baseEffectVal: 1.2 },
  { id: 'rel_chal_judge', slot: 'chalice', slotName: '圣杯', grade: 'legendary', name: '裁决圣杯', icon: '⚖️', desc: '对 Boss 终极裁决增伤', unlockForks: 140, baseOwnedAtk: 1.35, effectType: 'bossDmg', baseEffectVal: 1.3 },
];

export type TraitGrade = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';
export type TraitColor = 'red' | 'blue' | 'green' | 'gold' | 'purple';
export type TraitStatType = 'atk' | 'critDmg' | 'hp' | 'compDmg' | 'skillDmg' | 'bossDmg';

export interface TraitSlot {
  grade: TraitGrade;
  color: TraitColor;
  stat: TraitStatType;
  value: number; // 例如 0.75 = +75%
  locked: boolean;
}

export const TRAIT_GRADE_ORDER: TraitGrade[] = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
export const TRAIT_PITY_A_THRESHOLD = 40;
export const TRAIT_PITY_S_THRESHOLD = 150;
export const TRAIT_PRESET2_UNLOCK_STAGE = 31; // 通关 3-10（到达 4-1）
export const TRAIT_PRESET2_UNLOCK_GEMS = 500;

export interface TraitGradeMeta {
  color: string;
  weight: number;
  order: number;
  values: {
    atk: number;
    critDmg: number;
    hp: number;
    compDmg: number;
    skillDmg: number;
    bossDmg: number;
  };
}

export const TRAIT_GRADE_META: Record<TraitGrade, TraitGradeMeta> = {
  D: {
    color: '#94a3b8',
    weight: 30,
    order: 0,
    values: { atk: 0.06, skillDmg: 0.06, compDmg: 0.06, critDmg: 0.08, hp: 0.08, bossDmg: 0.08 },
  },
  C: {
    color: '#22c55e',
    weight: 25,
    order: 1,
    values: { atk: 0.12, skillDmg: 0.12, compDmg: 0.12, critDmg: 0.16, hp: 0.16, bossDmg: 0.15 },
  },
  B: {
    color: '#0ea5e9',
    weight: 19,
    order: 2,
    values: { atk: 0.22, skillDmg: 0.22, compDmg: 0.22, critDmg: 0.28, hp: 0.28, bossDmg: 0.25 },
  },
  A: {
    color: '#a855f7',
    weight: 13,
    order: 3,
    values: { atk: 0.38, skillDmg: 0.38, compDmg: 0.38, critDmg: 0.48, hp: 0.48, bossDmg: 0.4 },
  },
  S: {
    color: '#f59e0b',
    weight: 8,
    order: 4,
    values: { atk: 0.75, skillDmg: 0.75, compDmg: 0.75, critDmg: 0.9, hp: 0.9, bossDmg: 0.7 },
  },
  SS: {
    color: '#f43f5e',
    weight: 3.8,
    order: 5,
    values: { atk: 1.3, skillDmg: 1.3, compDmg: 1.3, critDmg: 1.6, hp: 1.6, bossDmg: 1.2 },
  },
  SSS: {
    color: '#eab308',
    weight: 1.2,
    order: 6,
    values: { atk: 2.2, skillDmg: 2.2, compDmg: 2.2, critDmg: 2.6, hp: 2.6, bossDmg: 2.0 },
  },
};

export const TRAIT_COLOR_META: Record<TraitColor, { name: string; hex: string; synergyDesc: string }> = {
  red: { name: '赤红', hex: '#ef4444', synergyDesc: '2/4件：攻击 +25% / +65%' },
  blue: { name: '幽蓝', hex: '#38bdf8', synergyDesc: '2/4件：暴伤 +35% / +90%' },
  green: { name: '翠绿', hex: '#22c55e', synergyDesc: '2/4件：血量 +35% / +90% & 减伤 12%' },
  gold: { name: '耀金', hex: '#eab308', synergyDesc: '2/4件：同伴伤 +35% / +90%' },
  purple: { name: '秘紫', hex: '#a855f7', synergyDesc: '2/4件：技能 & 大招伤 +35% / +90%' },
};

export const TRAIT_STAT_LABELS: Record<TraitStatType, string> = {
  atk: '攻击力',
  critDmg: '暴击伤害',
  hp: '生命值',
  compDmg: '同伴伤害',
  skillDmg: '技能伤害',
  bossDmg: 'Boss 增伤',
};

export function isHighTraitGrade(grade: TraitGrade): boolean {
  return grade === 'S' || grade === 'SS' || grade === 'SSS';
}

export function migrateTraitSlot(raw: { grade?: string; color?: string; stat?: string; locked?: boolean }): TraitSlot {
  let grade: TraitGrade = 'D';
  if (raw.grade === 'F' || raw.grade === 'D') grade = 'D';
  else if (raw.grade === 'E' || raw.grade === 'C') grade = 'C';
  else if (raw.grade === 'B' || raw.grade === 'A' || raw.grade === 'S' || raw.grade === 'SS' || raw.grade === 'SSS') {
    grade = raw.grade;
  }

  const validColors: TraitColor[] = ['red', 'blue', 'green', 'gold', 'purple'];
  const color: TraitColor = validColors.includes(raw.color as TraitColor) ? (raw.color as TraitColor) : 'red';

  const validStats: TraitStatType[] = ['atk', 'critDmg', 'hp', 'compDmg', 'skillDmg', 'bossDmg'];
  const stat: TraitStatType = validStats.includes(raw.stat as TraitStatType) ? (raw.stat as TraitStatType) : 'atk';

  return {
    grade,
    color,
    stat,
    value: TRAIT_GRADE_META[grade].values[stat],
    locked: Boolean(raw.locked),
  };
}

export type MineCellKind = 'dirt' | 'rock' | 'ore' | 'crystal' | 'fork' | 'trait' | 'gem' | 'chest';

export interface MineCell {
  row: number;
  col: number;
  kind: MineCellKind;
  dug: boolean;
  hp: number;
}

export interface ResearchDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  maxLevel: number;
  baseOreCost: number;
  stat: 'atk' | 'hp' | 'gold' | 'aspd' | 'critDmg' | 'skillDmg' | 'compDmg' | 'bossDmg';
  perLevelVal: number;
}

export const RESEARCH_CATALOG: ResearchDef[] = [
  { id: 'res_atk', name: '果冻压缩术', icon: '⚔️', desc: '全局攻击力 +8%/级', maxLevel: 20, baseOreCost: 10, stat: 'atk', perLevelVal: 0.08 },
  { id: 'res_hp', name: '弹性护膜', icon: '💚', desc: '全局生命值 +10%/级', maxLevel: 20, baseOreCost: 10, stat: 'hp', perLevelVal: 0.1 },
  { id: 'res_gold', name: '炼金提纯', icon: '💰', desc: '金币产出 +10%/级', maxLevel: 20, baseOreCost: 12, stat: 'gold', perLevelVal: 0.1 },
  { id: 'res_aspd', name: '神经加速', icon: '⚡', desc: '攻击速度 +3%/级', maxLevel: 15, baseOreCost: 15, stat: 'aspd', perLevelVal: 0.03 },
  { id: 'res_crit', name: '弱点洞察', icon: '💥', desc: '暴击伤害 +12%/级', maxLevel: 20, baseOreCost: 14, stat: 'critDmg', perLevelVal: 0.12 },
  { id: 'res_skill', name: '奥术增幅', icon: '🔮', desc: '技能伤害 +10%/级', maxLevel: 20, baseOreCost: 16, stat: 'skillDmg', perLevelVal: 0.1 },
  { id: 'res_comp', name: '羁绊训练', icon: '🐉', desc: '同伴伤害 +10%/级', maxLevel: 20, baseOreCost: 16, stat: 'compDmg', perLevelVal: 0.1 },
  { id: 'res_boss', name: '屠王策略', icon: '👑', desc: '对 Boss 伤害 +12%/级', maxLevel: 20, baseOreCost: 18, stat: 'bossDmg', perLevelVal: 0.12 },
];

export interface VillageBuildingDef {
  id: string;
  name: string;
  icon: string;
  outputLabel: string;
  upgradeOreCost: number;
}

export const VILLAGE_BUILDINGS: VillageBuildingDef[] = [
  { id: 'b_workshop', name: '果冻工坊', icon: '🏭', outputLabel: '每分钟产出 史莱姆水晶', upgradeOreCost: 15 },
  { id: 'b_altar', name: '符文矿场', icon: '⛏️', outputLabel: '每分钟产出 科研蓝矿石', upgradeOreCost: 15 },
  { id: 'b_vault', name: '战利品宝库', icon: '🏛️', outputLabel: '每分钟产出 叉子 & 特性点', upgradeOreCost: 20 },
];

export interface EndgameMultipliers {
  atkMult: number;
  hpMult: number;
  goldMult: number;
  aspdMult: number;
  critRateAdd: number;
  critDmgAdd: number;
  skillDmgMult: number;
  compDmgMult: number;
  bossDmgMult: number;
  dmgReduceAdd: number;
  skillCdrAdd: number;
  compAspdAdd: number;
  ultDmgAdd: number;
  hpRegenAdd: number;
}

export interface EndgameSaveData {
  relicLevels: Record<string, number>;
  equippedRelics: Partial<Record<RelicSlotId, string>>;
  traits: TraitSlot[];
  traitPresets?: [TraitSlot[], TraitSlot[]];
  activeTraitPreset?: 0 | 1;
  traitPreset2Unlocked?: boolean;
  traitPityA?: number;
  traitPityS?: number;
  traitPoints: number;
  mineDepth: number;
  mineCells: MineCell[];
  pickaxes: number;
  bombs: number;
  drills: number;
  ore: number;
  researchLevels: Record<string, number>;
  villageLevels: Record<string, number>;
  villageLastCollectAt: number;
}

export const MINE_COLS = 6;
export const MINE_ROWS = 5;

export class EndgameSystem {
  public relicLevels: Record<string, number> = {};
  public equippedRelics: Partial<Record<RelicSlotId, string>> = {};
  public traitPresets: [TraitSlot[], TraitSlot[]];
  public activeTraitPreset: 0 | 1 = 0;
  public traitPreset2Unlocked = false;
  public traitPityA = 0;
  public traitPityS = 0;
  public traitPoints = 50;

  public get traits(): TraitSlot[] {
    return this.traitPresets[this.activeTraitPreset];
  }

  public set traits(next: TraitSlot[]) {
    this.traitPresets[this.activeTraitPreset] = next;
    this.cachedMultipliers = null;
  }

  public mineDepth = 1;
  public mineCells: MineCell[] = [];
  public pickaxes = 25;
  public bombs = 3;
  public drills = 2;
  public ore = 0;

  public researchLevels: Record<string, number> = {};
  public villageLevels: Record<string, number> = {
    b_workshop: 1,
    b_altar: 1,
    b_vault: 1,
  };
  public villageLastCollectAt = Date.now();
  private cachedMultipliers: EndgameMultipliers | null = null;

  constructor(saved?: EndgameSaveData | null) {
    if (saved) {
      this.relicLevels = { ...(saved.relicLevels || {}) };
      this.equippedRelics = { ...(saved.equippedRelics || {}) };
      const normalizePreset = (arr?: TraitSlot[]) =>
        Array.isArray(arr) && arr.length === 5 ? arr.map((t) => migrateTraitSlot(t)) : this.createDefaultTraits();
      if (Array.isArray(saved.traitPresets) && saved.traitPresets.length === 2) {
        this.traitPresets = [normalizePreset(saved.traitPresets[0]), normalizePreset(saved.traitPresets[1])];
      } else {
        this.traitPresets = [normalizePreset(saved.traits), this.createDefaultTraits()];
      }
      this.activeTraitPreset = saved.activeTraitPreset === 1 ? 1 : 0;
      this.traitPreset2Unlocked = Boolean(saved.traitPreset2Unlocked);
      this.traitPityA = Math.max(0, Math.floor(saved.traitPityA ?? 0));
      this.traitPityS = Math.max(0, Math.floor(saved.traitPityS ?? 0));
      this.traitPoints = Math.max(0, Math.floor(saved.traitPoints ?? 500));
      this.mineDepth = Math.max(1, saved.mineDepth || 1);
      this.mineCells = Array.isArray(saved.mineCells) && saved.mineCells.length > 0 ? saved.mineCells : this.generateMineLayer(this.mineDepth);
      this.pickaxes = Math.max(0, Math.floor(saved.pickaxes ?? 40));
      this.bombs = Math.max(0, Math.floor(saved.bombs ?? 5));
      this.drills = Math.max(0, Math.floor(saved.drills ?? 3));
      this.ore = Math.max(0, Math.floor(saved.ore ?? 30));
      this.researchLevels = { ...(saved.researchLevels || {}) };
      this.villageLevels = { b_workshop: 1, b_altar: 1, b_vault: 1, ...(saved.villageLevels || {}) };
      this.villageLastCollectAt = saved.villageLastCollectAt || Date.now();
    } else {
      this.traitPresets = [this.createDefaultTraits(), this.createDefaultTraits()];
      this.mineCells = this.generateMineLayer(1);
    }
  }

  public exportSave(): EndgameSaveData {
    return {
      relicLevels: { ...this.relicLevels },
      equippedRelics: { ...this.equippedRelics },
      traits: this.traits.map((t) => ({ ...t })),
      traitPresets: [
        this.traitPresets[0].map((t) => ({ ...t })),
        this.traitPresets[1].map((t) => ({ ...t })),
      ],
      activeTraitPreset: this.activeTraitPreset,
      traitPreset2Unlocked: this.traitPreset2Unlocked,
      traitPityA: this.traitPityA,
      traitPityS: this.traitPityS,
      traitPoints: this.traitPoints,
      mineDepth: this.mineDepth,
      mineCells: this.mineCells.map((c) => ({ ...c })),
      pickaxes: this.pickaxes,
      bombs: this.bombs,
      drills: this.drills,
      ore: this.ore,
      researchLevels: { ...this.researchLevels },
      villageLevels: { ...this.villageLevels },
      villageLastCollectAt: this.villageLastCollectAt,
    };
  }

  // ===== 遗物 =====
  public getRelicUpgradeCost(def: RelicDef): number {
    const lv = this.relicLevels[def.id] || 0;
    if (lv === 0) return def.unlockForks;
    return Math.floor(def.unlockForks * 0.6 * Math.pow(1.25, lv - 1));
  }

  public unlockOrUpgradeRelic(id: string, forks: number): { ok: boolean; spent: number; msg: string } {
    const def = RELIC_CATALOG.find((r) => r.id === id);
    if (!def) return { ok: false, spent: 0, msg: '未知遗物' };
    const cost = this.getRelicUpgradeCost(def);
    if (forks < cost) return { ok: false, spent: 0, msg: `需要 ${cost} 把叉子 🍴` };

    const prevLv = this.relicLevels[id] || 0;
    this.relicLevels[id] = prevLv + 1;
    if (!this.equippedRelics[def.slot]) {
      this.equippedRelics[def.slot] = id;
    }
    this.cachedMultipliers = null;
    return {
      ok: true,
      spent: cost,
      msg: prevLv === 0 ? `成功解锁遗物【${def.name}】！` : `【${def.name}】升至 Lv.${prevLv + 1}！`,
    };
  }

  public equipRelic(id: string): boolean {
    const def = RELIC_CATALOG.find((r) => r.id === id);
    if (!def || !(this.relicLevels[id] > 0)) return false;
    this.equippedRelics[def.slot] = id;
    this.cachedMultipliers = null;
    return true;
  }

  // ===== 特性洗练（7 阶 D~SSS + 5 色羁绊 + 防误刷 + 40/150 保底 + 双预设） =====
  public getTraitRerollCost(): number {
    const lockedCount = this.traits.filter((t) => t.locked).length;
    return 5 + lockedCount * 5;
  }

  public hasUnlockedHighGradeTrait(): boolean {
    return this.traits.some((t) => !t.locked && isHighTraitGrade(t.grade));
  }

  public toggleTraitLock(idx: number): void {
    if (!this.traits[idx]) return;
    const lockedCount = this.traits.filter((t) => t.locked).length;
    if (!this.traits[idx].locked && lockedCount >= 4) return; // 至少留 1 条可洗练
    this.traits[idx].locked = !this.traits[idx].locked;
  }

  public rerollTraits(forceConfirm = false): { ok: boolean; msg: string; needConfirm?: boolean } {
    const cost = this.getTraitRerollCost();
    if (this.traitPoints < cost) return { ok: false, msg: `特性点数不足（需要 ${cost} 点）` };

    if (!forceConfirm && this.hasUnlockedHighGradeTrait()) {
      return {
        ok: false,
        needConfirm: true,
        msg: '未锁定槽位包含 S / SS / SSS 极品特性，确认要覆盖洗练吗？',
      };
    }

    const unlockedIndices: number[] = [];
    for (let i = 0; i < this.traits.length; i++) {
      if (!this.traits[i].locked) unlockedIndices.push(i);
    }
    if (unlockedIndices.length === 0) {
      return { ok: false, msg: '至少保留 1 条未锁定特性才可洗练' };
    }

    this.traitPoints -= cost;
    this.traitPityA += 1;
    this.traitPityS += 1;

    let minGuaranteedOrder = 0;
    if (this.traitPityS >= TRAIT_PITY_S_THRESHOLD) {
      minGuaranteedOrder = TRAIT_GRADE_META.S.order;
    } else if (this.traitPityA >= TRAIT_PITY_A_THRESHOLD) {
      minGuaranteedOrder = TRAIT_GRADE_META.A.order;
    }

    let hitAPlus = false;
    let hitSPlus = false;
    for (let k = 0; k < unlockedIndices.length; k++) {
      const idx = unlockedIndices[k];
      const minOrder = k === 0 ? minGuaranteedOrder : 0;
      const rolled = this.rollOneTrait(minOrder);
      this.traits[idx] = rolled;
      const ord = TRAIT_GRADE_META[rolled.grade].order;
      if (ord >= TRAIT_GRADE_META.A.order) hitAPlus = true;
      if (ord >= TRAIT_GRADE_META.S.order) hitSPlus = true;
    }

    if (hitSPlus) {
      this.traitPityS = 0;
      this.traitPityA = 0;
    } else if (hitAPlus) {
      this.traitPityA = 0;
    }

    this.cachedMultipliers = null;
    return { ok: true, msg: minGuaranteedOrder >= TRAIT_GRADE_META.S.order ? '触发 S+ 保底洗练完成！' : minGuaranteedOrder >= TRAIT_GRADE_META.A.order ? '触发 A+ 保底洗练完成！' : '洗练完成！' };
  }

  public isTraitPreset2Unlocked(maxStageReached: number): boolean {
    return this.traitPreset2Unlocked || maxStageReached >= TRAIT_PRESET2_UNLOCK_STAGE;
  }

  public unlockTraitPreset2(): void {
    this.traitPreset2Unlocked = true;
  }

  public switchTraitPreset(index: 0 | 1, maxStageReached: number): { ok: boolean; msg: string } {
    if (index === 1) {
      if (!this.isTraitPreset2Unlocked(maxStageReached)) {
        return {
          ok: false,
          msg: `通关 3-10（到达 4-1）或消耗 ${TRAIT_PRESET2_UNLOCK_GEMS} 钻解锁方案 2`,
        };
      }
      this.traitPreset2Unlocked = true;
    }
    this.activeTraitPreset = index;
    this.cachedMultipliers = null;
    return { ok: true, msg: `已切换至特性方案 ${index + 1}` };
  }

  public getTraitSynergyCounts(): Record<TraitColor, number> {
    const counts: Record<TraitColor, number> = { red: 0, blue: 0, green: 0, gold: 0, purple: 0 };
    for (const t of this.traits) counts[t.color] += 1;
    return counts;
  }

  // ===== 地下挖矿 =====
  public isCellDiggable(cell: MineCell): boolean {
    if (cell.dug) return false;
    if (cell.row === 0) return true;
    const neighbors = [
      { r: cell.row - 1, c: cell.col },
      { r: cell.row + 1, c: cell.col },
      { r: cell.row, c: cell.col - 1 },
      { r: cell.row, c: cell.col + 1 },
    ];
    return neighbors.some((n) => {
      const found = this.mineCells.find((m) => m.row === n.r && m.col === n.c);
      return Boolean(found && found.dug);
    });
  }

  public digCell(
    row: number,
    col: number,
    tool: 'pickaxe' | 'bomb' | 'drill'
  ): {
    ok: boolean;
    msg: string;
    gems: number;
    crystals: number;
    forks: number;
    ore: number;
    traitPts: number;
    descended: boolean;
  } {
    const empty = { ok: false, msg: '', gems: 0, crystals: 0, forks: 0, ore: 0, traitPts: 0, descended: false };
    const target = this.mineCells.find((c) => c.row === row && c.col === col);
    if (!target || target.dug) return empty;

    if (tool === 'pickaxe') {
      if (!this.isCellDiggable(target)) return { ...empty, msg: '只能挖掘已暴露的相邻矿块！' };
      if (this.pickaxes <= 0) return { ...empty, msg: '镐子不足，点击右上角可免费补充！' };
      this.pickaxes -= 1;
    } else if (tool === 'bomb') {
      if (this.bombs <= 0) return { ...empty, msg: '炸弹不足！' };
      this.bombs -= 1;
    } else {
      if (this.drills <= 0) return { ...empty, msg: '钻头不足！' };
      this.drills -= 1;
    }

    const targets: MineCell[] =
      tool === 'pickaxe'
        ? [target]
        : tool === 'bomb'
          ? this.mineCells.filter((c) => !c.dug && Math.abs(c.row - row) <= 1 && Math.abs(c.col - col) <= 1)
          : this.mineCells.filter((c) => !c.dug && c.col === col);

    let gems = 0;
    let crystals = 0;
    let forks = 0;
    let ore = 0;
    let traitPts = 0;
    const depthScale = 1 + (this.mineDepth - 1) * 0.15;

    for (const c of targets) {
      c.dug = true;
      if (c.kind === 'ore') ore += Math.ceil(4 * depthScale);
      else if (c.kind === 'crystal') crystals += Math.ceil(12 * depthScale);
      else if (c.kind === 'fork') forks += Math.ceil(10 * depthScale);
      else if (c.kind === 'trait') traitPts += Math.ceil(25 * depthScale);
      else if (c.kind === 'gem') gems += Math.ceil(45 * depthScale);
      else if (c.kind === 'chest') {
        gems += Math.ceil(80 * depthScale);
        ore += Math.ceil(8 * depthScale);
        forks += Math.ceil(15 * depthScale);
      } else {
        ore += 1;
      }
    }

    this.ore += ore;
    this.traitPoints += traitPts;

    // 挖穿最后一行任意一格，或挖掉 75% 以上自动进入更深矿层
    const bottomDug = this.mineCells.some((c) => c.row === MINE_ROWS - 1 && c.dug);
    let descended = false;
    if (bottomDug) {
      this.mineDepth += 1;
      this.mineCells = this.generateMineLayer(this.mineDepth);
      descended = true;
    }

    const rewardParts: string[] = [];
    if (ore > 0) rewardParts.push(`🪨+${ore}`);
    if (gems > 0) rewardParts.push(`💎钻+${gems}`);
    if (crystals > 0) rewardParts.push(`水晶+${crystals}`);
    if (forks > 0) rewardParts.push(`🍴+${forks}`);
    if (traitPts > 0) rewardParts.push(`特性点+${traitPts}`);
    const prefix = descended ? `深入第 ${this.mineDepth} 层！` : '';

    return {
      ok: true,
      msg: `${prefix}${rewardParts.join(' ')}`,
      gems,
      crystals,
      forks,
      ore,
      traitPts,
      descended,
    };
  }

  public refillMineTools(): void {
    this.pickaxes = Math.max(this.pickaxes, 40);
    this.bombs = Math.max(this.bombs, 5);
    this.drills = Math.max(this.drills, 3);
  }

  // ===== 科研树 =====
  public getResearchCost(def: ResearchDef): number {
    const lv = this.researchLevels[def.id] || 0;
    return Math.floor(def.baseOreCost * Math.pow(1.25, lv));
  }

  public upgradeResearch(id: string): { ok: boolean; msg: string } {
    const def = RESEARCH_CATALOG.find((r) => r.id === id);
    if (!def) return { ok: false, msg: '未知科技' };
    const lv = this.researchLevels[id] || 0;
    if (lv >= def.maxLevel) return { ok: false, msg: '已达最高等级' };
    const cost = this.getResearchCost(def);
    if (this.ore < cost) return { ok: false, msg: `蓝矿石不足（需要 ${cost}）` };
    this.ore -= cost;
    this.researchLevels[id] = lv + 1;
    this.cachedMultipliers = null;
    return { ok: true, msg: `【${def.name}】升至 Lv.${lv + 1}！` };
  }

  // ===== 战利品村落 =====
  public getVillagePending(): { minutes: number; crystals: number; ore: number; forks: number; traitPts: number } {
    const diffMin = Math.min(480, Math.max(0, (Date.now() - this.villageLastCollectAt) / 60_000));
    const wLv = this.villageLevels.b_workshop || 1;
    const aLv = this.villageLevels.b_altar || 1;
    const vLv = this.villageLevels.b_vault || 1;
    return {
      minutes: Math.floor(diffMin),
      crystals: Math.floor(diffMin * (6 + wLv * 4)),
      ore: Math.floor(diffMin * (4 + aLv * 3)),
      forks: Math.floor(diffMin * (3 + vLv * 2.5)),
      traitPts: Math.floor(diffMin * (8 + vLv * 5)),
    };
  }

  public collectVillage(): { crystals: number; ore: number; forks: number; traitPts: number } {
    const p = this.getVillagePending();
    // 即使不足 1 分钟也给保底小奖励，让玩家点一下有即时正反馈
    const crystals = Math.max(5 * (this.villageLevels.b_workshop || 1), p.crystals);
    const ore = Math.max(3 * (this.villageLevels.b_altar || 1), p.ore);
    const forks = Math.max(3 * (this.villageLevels.b_vault || 1), p.forks);
    const traitPts = Math.max(10 * (this.villageLevels.b_vault || 1), p.traitPts);
    this.ore += ore;
    this.traitPoints += traitPts;
    this.villageLastCollectAt = Date.now();
    return { crystals, ore, forks, traitPts };
  }

  public upgradeVillageBuilding(id: string): { ok: boolean; msg: string } {
    const def = VILLAGE_BUILDINGS.find((b) => b.id === id);
    if (!def) return { ok: false, msg: '未知建筑' };
    const lv = this.villageLevels[id] || 1;
    const cost = Math.floor(def.upgradeOreCost * Math.pow(1.4, lv - 1));
    if (this.ore < cost) return { ok: false, msg: `蓝矿石不足（需要 ${cost}）` };
    this.ore -= cost;
    this.villageLevels[id] = lv + 1;
    return { ok: true, msg: `【${def.name}】升至 Lv.${lv + 1}，产出大幅提升！` };
  }

  // ===== 汇总所有终局全局加成（带脏标记缓存） =====
  public getMultipliers(): EndgameMultipliers {
    if (this.cachedMultipliers) return this.cachedMultipliers;
    let atkAdd = 0;
    let hpAdd = 0;
    let goldAdd = 0;
    let aspdAdd = 0;
    let critRateAdd = 0;
    let critDmgAdd = 0;
    let skillDmgAdd = 0;
    let compDmgAdd = 0;
    let bossDmgAdd = 0;
    let dmgReduceAdd = 0;
    let skillCdrAdd = 0;
    let compAspdAdd = 0;
    let ultDmgAdd = 0;
    let hpRegenAdd = 0;

    // 1. 遗物（持有 + 进化倍率 + 装备）
    for (const def of RELIC_CATALOG) {
      const lv = this.relicLevels[def.id] || 0;
      if (lv <= 0) continue;
      const evo = getRelicEvolutionMeta(def, lv);
      atkAdd += def.baseOwnedAtk * (1 + (lv - 1) * 0.25) * evo.ownedMult;

      if (this.equippedRelics[def.slot] === def.id) {
        const val = def.baseEffectVal * (1 + (lv - 1) * 0.2);
        if (def.effectType === 'atk') atkAdd += val;
        else if (def.effectType === 'hp') hpAdd += val;
        else if (def.effectType === 'gold') goldAdd += val;
        else if (def.effectType === 'aspd') aspdAdd += val;
        else if (def.effectType === 'critRate') critRateAdd += val;
        else if (def.effectType === 'critDmg') critDmgAdd += val;
        else if (def.effectType === 'skillDmg') skillDmgAdd += val;
        else if (def.effectType === 'compDmg') compDmgAdd += val;
        else if (def.effectType === 'bossDmg') bossDmgAdd += val;

        if (def.secondaryEffect) {
          const secVal = def.secondaryEffect.val * (1 + Math.min(2.0, (lv - 1) * 0.05));
          if (def.secondaryEffect.type === 'atk') atkAdd += secVal;
          else if (def.secondaryEffect.type === 'skillCdr') skillCdrAdd += Math.min(0.2, secVal);
          else if (def.secondaryEffect.type === 'regen') hpRegenAdd += secVal;
          else if (def.secondaryEffect.type === 'compAspd') compAspdAdd += secVal;
          else if (def.secondaryEffect.type === 'ultDmg') ultDmgAdd += secVal;
        }
      }
    }

    // 2. 特性词条 + 5 色羁绊
    for (const t of this.traits) {
      if (t.stat === 'atk') atkAdd += t.value;
      else if (t.stat === 'hp') hpAdd += t.value;
      else if (t.stat === 'critDmg') critDmgAdd += t.value;
      else if (t.stat === 'compDmg') compDmgAdd += t.value;
      else if (t.stat === 'skillDmg') skillDmgAdd += t.value;
      else if (t.stat === 'bossDmg') bossDmgAdd += t.value;
    }
    const syn = this.getTraitSynergyCounts();
    if (syn.red >= 4) atkAdd += 0.65;
    else if (syn.red >= 2) atkAdd += 0.25;
    if (syn.blue >= 4) critDmgAdd += 0.9;
    else if (syn.blue >= 2) critDmgAdd += 0.35;
    if (syn.green >= 4) {
      hpAdd += 0.9;
      dmgReduceAdd += 0.12;
    } else if (syn.green >= 2) {
      hpAdd += 0.35;
    }
    if (syn.gold >= 4) compDmgAdd += 0.9;
    else if (syn.gold >= 2) compDmgAdd += 0.35;
    if (syn.purple >= 4) skillDmgAdd += 0.9;
    else if (syn.purple >= 2) skillDmgAdd += 0.35;

    // 3. 科研树
    for (const r of RESEARCH_CATALOG) {
      const lv = this.researchLevels[r.id] || 0;
      if (lv <= 0) continue;
      const val = lv * r.perLevelVal;
      if (r.stat === 'atk') atkAdd += val;
      else if (r.stat === 'hp') hpAdd += val;
      else if (r.stat === 'gold') goldAdd += val;
      else if (r.stat === 'aspd') aspdAdd += val;
      else if (r.stat === 'critDmg') critDmgAdd += val;
      else if (r.stat === 'skillDmg') skillDmgAdd += val;
      else if (r.stat === 'compDmg') compDmgAdd += val;
      else if (r.stat === 'bossDmg') bossDmgAdd += val;
    }

    this.cachedMultipliers = {
      atkMult: 1 + atkAdd,
      hpMult: 1 + hpAdd,
      goldMult: 1 + goldAdd,
      aspdMult: 1 + aspdAdd,
      critRateAdd,
      critDmgAdd,
      skillDmgMult: 1 + skillDmgAdd,
      compDmgMult: 1 + compDmgAdd,
      bossDmgMult: 1 + bossDmgAdd,
      dmgReduceAdd,
      skillCdrAdd,
      compAspdAdd,
      ultDmgAdd,
      hpRegenAdd,
    };
    return this.cachedMultipliers;
  }

  private createDefaultTraits(): TraitSlot[] {
    return Array.from({ length: 5 }, () => this.rollOneTrait(0));
  }

  private rollOneTrait(minOrder = 0): TraitSlot {
    const grades = (Object.entries(TRAIT_GRADE_META) as Array<[TraitGrade, TraitGradeMeta]>).filter(
      ([, meta]) => meta.order >= minOrder
    );
    const total = grades.reduce((s, [, m]) => s + m.weight, 0);
    let r = Math.random() * total;
    let grade: TraitGrade = grades[0][0];
    for (const [g, meta] of grades) {
      r -= meta.weight;
      if (r <= 0) {
        grade = g;
        break;
      }
    }
    const colors: TraitColor[] = ['red', 'blue', 'green', 'gold', 'purple'];
    const stats: TraitStatType[] = ['atk', 'critDmg', 'hp', 'compDmg', 'skillDmg', 'bossDmg'];
    const stat = stats[Math.floor(Math.random() * stats.length)];
    return {
      grade,
      color: colors[Math.floor(Math.random() * colors.length)],
      stat,
      value: TRAIT_GRADE_META[grade].values[stat],
      locked: false,
    };
  }

  private generateMineLayer(depth: number): MineCell[] {
    const cells: MineCell[] = [];
    for (let row = 0; row < MINE_ROWS; row++) {
      for (let col = 0; col < MINE_COLS; col++) {
        const roll = Math.random();
        let kind: MineCellKind = 'dirt';
        if (roll < 0.06 + Math.min(0.06, depth * 0.005)) kind = 'chest';
        else if (roll < 0.16) kind = 'gem';
        else if (roll < 0.30) kind = 'ore';
        else if (roll < 0.42) kind = 'crystal';
        else if (roll < 0.54) kind = 'fork';
        else if (roll < 0.66) kind = 'trait';
        else if (roll < 0.78) kind = 'rock';
        cells.push({ row, col, kind, dug: false, hp: 1 });
      }
    }
    return cells;
  }
}
