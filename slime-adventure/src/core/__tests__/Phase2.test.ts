import { describe, expect, it } from 'vitest';
import { BigNumber } from '../BigNumber';
import {
  ADVANCED_STAT_KEYS,
  calculatePurchasePlan,
  computeAdvancedStats,
  createInitialStatLevels,
  getUpgradeCost,
  isStatUnlocked,
} from '../GrowthSystem';
import { BattleEngine } from '../BattleEngine';
import { EndgameSystem, TRAIT_GRADE_META, migrateTraitSlot } from '../EndgameSystem';
import { CollectionSystem } from '../CollectionSystem';
import { getAffixSlotCount, rollEquipAffixes, scoreEquipAffixes } from '../AffixSystem';
import {
  ALL_EQUIPS,
  ARMOR_CATALOG,
  COMPANION_CATALOG,
  SKILL_CATALOG,
  WEAPON_CATALOG,
} from '../../data/catalog';
import { parseSaveData } from '../SaveProtocol';

describe('进阶 6 项成长', () => {
  it('初始等级为 0，且通关 2-10 前锁定', () => {
    const lv = createInitialStatLevels();
    for (const k of ADVANCED_STAT_KEYS) expect(lv[k]).toBe(0);
    expect(isStatUnlocked('doubleShot', 20)).toBe(false);
    expect(isStatUnlocked('doubleShot', 21)).toBe(true);
    const engine = new BattleEngine(null);
    engine.gold = BigNumber.from(1e9);
    expect(engine.upgradeStat('doubleShot', 1)).toBe(false);
    engine.maxStageReached = 21;
    expect(engine.upgradeStat('doubleShot', 1)).toBe(true);
    expect(engine.statLevels.doubleShot).toBe(1);
  });

  it('Lv.0 -> Lv.1 费用恰为 baseCost，满级后不可再买', () => {
    expect(getUpgradeCost('doubleShot', 0, 1).toNumber()).toBe(3000);
    const plan = calculatePurchasePlan('skillHaste', 70, BigNumber.from(1e30), 'MAX');
    expect(plan.isMaxed).toBe(true);
  });

  it('满级数值对齐设计文档', () => {
    const a = computeAdvancedStats({
      doubleShot: 100,
      skillHaste: 70,
      companionSynergy: 100,
      bossBreaker: 50,
      treasureSense: 100,
      comboBlast: 100,
    });
    expect(a.doubleShotChance).toBeCloseTo(0.5);
    expect(a.skillHasteCdr).toBeCloseTo(0.35);
    expect(a.companionCritInherit).toBeCloseTo(0.5);
    expect(a.bossDmgBonus).toBeCloseTo(1.0);
    expect(a.bossTimeBonusSec).toBe(5);
    expect(a.treasureGoldBonus).toBeCloseTo(1.5);
    expect(a.comboBlastMult).toBeCloseTo(2.0);
  });
});

describe('特性洗练升级', () => {
  it('7 阶权重总和为 100，旧 F/E 无损映射为 D/C', () => {
    const total = Object.values(TRAIT_GRADE_META).reduce((s, m) => s + m.weight, 0);
    expect(total).toBeCloseTo(100);
    expect(migrateTraitSlot({ grade: 'F', color: 'red', stat: 'atk' }).grade).toBe('D');
    expect(migrateTraitSlot({ grade: 'E', color: 'gold', stat: 'hp' }).grade).toBe('C');
  });

  it('含未锁定 S+ 时需二次确认，确认后才扣点', () => {
    const eg = new EndgameSystem();
    eg.traitPoints = 1000;
    eg.traits[0] = { ...eg.traits[0], grade: 'SSS', locked: false, value: 2.2, stat: 'atk' };
    const r1 = eg.rerollTraits();
    expect(r1.ok).toBe(false);
    expect(r1.needConfirm).toBe(true);
    expect(eg.traitPoints).toBe(1000);
    expect(eg.rerollTraits(true).ok).toBe(true);
    expect(eg.traitPoints).toBeLessThan(1000);
  });

  it('40 次保底必出 A+，150 次保底必出 S+', () => {
    const eg = new EndgameSystem();
    eg.traitPoints = 1e6;
    eg.traitPityA = 39;
    eg.traitPityS = 0;
    eg.rerollTraits(true);
    expect(eg.traits.some((t) => TRAIT_GRADE_META[t.grade].order >= 3)).toBe(true);
    eg.traitPityS = 149;
    eg.rerollTraits(true);
    expect(eg.traits.some((t) => TRAIT_GRADE_META[t.grade].order >= 4)).toBe(true);
    expect(eg.traitPityS).toBe(0);
  });

  it('双预设：方案 2 需通关 3-10，切换后独立存档', () => {
    const eg = new EndgameSystem();
    expect(eg.switchTraitPreset(1, 20).ok).toBe(false);
    expect(eg.switchTraitPreset(1, 31).ok).toBe(true);
    const saved = eg.exportSave();
    const eg2 = new EndgameSystem(saved);
    expect(eg2.activeTraitPreset).toBe(1);
    expect(eg2.traitPresets[0]).toHaveLength(5);
    expect(eg2.traitPresets[1]).toHaveLength(5);
  });
});

describe('图鉴扩容与守恒', () => {
  it('数量对齐 184 件完整图鉴目标', () => {
    expect(WEAPON_CATALOG).toHaveLength(56);
    expect(ARMOR_CATALOG).toHaveLength(56);
    expect(SKILL_CATALOG).toHaveLength(36);
    expect(COMPANION_CATALOG).toHaveLength(36);
  });

  it('ID 唯一且 nextTierId 均有效', () => {
    for (const list of [ALL_EQUIPS, SKILL_CATALOG, COMPANION_CATALOG]) {
      const ids = new Set(list.map((x) => x.id));
      expect(ids.size).toBe(list.length);
      for (const it of list) {
        if (it.nextTierId) expect(ids.has(it.nextTierId)).toBe(true);
      }
    }
  });

  it('武器/防具总持有加成与旧版 7 件守恒（20.86）', () => {
    const sum = (l: typeof WEAPON_CATALOG) => l.reduce((s, x) => s + x.baseOwnedBonus, 0);
    expect(sum(WEAPON_CATALOG)).toBeCloseTo(20.86, 2);
    expect(sum(ARMOR_CATALOG)).toBeCloseTo(20.86, 2);
  });
});

describe('装备副词条引擎', () => {
  it('槽位数按品质：灰绿 0 / 蓝 1 / 紫 2 / 金 3 / 红彩 4', () => {
    expect(getAffixSlotCount('common')).toBe(0);
    expect(getAffixSlotCount('rare')).toBe(1);
    expect(getAffixSlotCount('epic')).toBe(2);
    expect(getAffixSlotCount('legendary')).toBe(3);
    expect(getAffixSlotCount('exotic')).toBe(4);
  });

  it('太古变异概率约 5%（红/彩），且必含 1 条特殊机制词条', () => {
    let ancient = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) {
      const r = rollEquipAffixes('weapon', 'mythic');
      if (r.isAncient) {
        ancient++;
        expect(r.affixes.some((a) => a.tier !== 'normal')).toBe(true);
      }
    }
    expect(ancient / N).toBeGreaterThan(0.03);
    expect(ancient / N).toBeLessThan(0.07);
  });

  it('重铸锁定槽位保持不变，消耗重铸石', () => {
    const col = new CollectionSystem();
    col.grantItem('wp_exotic', 1);
    const before = col.items.wp_exotic.affixes!.map((a) => ({ ...a }));
    const stones = col.reforgeStones;
    const res = col.reforgeEquipAffixes('wp_exotic', [0, 1]);
    expect(res.ok).toBe(true);
    expect(col.items.wp_exotic.affixes![0]).toEqual(before[0]);
    expect(col.items.wp_exotic.affixes![1]).toEqual(before[1]);
    expect(col.reforgeStones).toBe(stones - res.cost);
  });

  it('无损萃取仅限同部位，并转移词条', () => {
    const col = new CollectionSystem();
    col.grantItem('wp_exotic', 1);
    col.grantItem('wp_dragon', 1);
    col.grantItem('ar_exotic', 1);
    const src = col.items.wp_dragon.affixes!.map((a) => ({ ...a }));
    expect(col.extractEquipAffixes('wp_dragon', 'ar_exotic').ok).toBe(false);
    const res = col.extractEquipAffixes('wp_dragon', 'wp_exotic');
    expect(res.ok).toBe(true);
    expect(col.items.wp_exotic.affixes!.slice(0, src.length)).toEqual(src);
  });

  it('重复蓝+装备更优词条进入待定，可保留/替换', () => {
    const col = new CollectionSystem();
    col.grantItem('wp_exotic', 1);
    col.items.wp_exotic.affixes = [{ kind: 'atkPct', value: 0.01, tier: 'normal', label: 'weak' }];
    col.items.wp_exotic.isAncient = false;
    for (let i = 0; i < 300 && !col.items.wp_exotic.pendingAffixes; i++) {
      (col as unknown as { rollDuplicateEquipAffix: (d: unknown) => unknown }).rollDuplicateEquipAffix(
        WEAPON_CATALOG.find((w) => w.id === 'wp_exotic')
      );
    }
    expect(col.items.wp_exotic.pendingAffixes).toBeDefined();
    const pendingScore = scoreEquipAffixes(col.items.wp_exotic.pendingAffixes);
    expect(col.resolvePendingAffixes('wp_exotic', true)).toBe(true);
    expect(scoreEquipAffixes(col.items.wp_exotic.affixes)).toBeCloseTo(pendingScore, 1);
    expect(col.items.wp_exotic.pendingAffixes).toBeUndefined();
  });
});

describe('V6 存档与乘区收束', () => {
  it('V5 存档（缺少进阶字段与旧特性）无损升级', () => {
    const base = new BattleEngine(null).exportSave();
    const v5Like = {
      ...base,
      version: 5 as const,
      statLevels: { atk: 10, hp: 10, hpRegen: 1, aspd: 1, critRate: 1, critDmg: 1 },
      endgame: {
        ...base.endgame,
        traitPresets: undefined,
        traits: base.endgame.traits.map((t) => ({ ...t, grade: 'F' as never })),
      },
    };
    const parsed = parseSaveData(v5Like as never);
    expect(parsed?.statLevels.doubleShot).toBe(0);
    const engine = new BattleEngine(v5Like as never);
    expect(engine.statLevels.atk).toBe(10);
    expect(engine.endgame.traits.every((t) => t.grade === 'D')).toBe(true);
    expect(engine.exportSave().version).toBe(6);
  });

  it('6 大乘区明细均为有限正数', () => {
    const engine = new BattleEngine(null);
    const b = engine.getMultiplierBreakdown();
    expect(b.m1_baseAtk.gt(0)).toBe(true);
    for (const v of [b.m2_equipAndCatalog, b.m3_slimeLegion, b.m4_endgameBuild, b.m5_bossMult, b.m6_tempBuff]) {
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThan(0);
    }
  });
});
