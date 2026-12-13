import { describe, expect, it } from 'vitest';
import { CollectionSystem } from '../CollectionSystem';
import { WEAPON_CATALOG } from '../../data/catalog';

describe('CollectionSystem', () => {
  it('严格起步仅解锁 1 个技能和 1 只同伴', () => {
    const col = new CollectionSystem();
    expect(col.equippedSkills).toEqual(['barrage']);
    expect(col.equippedCompanions).toEqual(['chicken']);
    expect(col.equippedWeaponId).toBeNull();
    expect(col.equippedArmorId).toBeNull();
  });

  it('三池抽卡推进卡池经验与等级，并正确记录持有数量', () => {
    const col = new CollectionSystem();
    const res = col.rollGacha('equip', 35);
    expect(res).toHaveLength(35);
    expect(col.pools.equip.level).toBeGreaterThanOrEqual(1);
    const totalOwned = Object.values(col.items).filter((i) => i.unlocked).length;
    expect(totalOwned).toBeGreaterThan(2);
  });

  it('5 合 1 一键强化能升级并向上合成更高品质装备', () => {
    const col = new CollectionSystem();
    const firstWeapon = WEAPON_CATALOG[0];
    const secondWeapon = WEAPON_CATALOG.find((w) => w.id === firstWeapon.nextTierId)!;

    // 给予第一把武器，设到 Lv.5（下一级需 6 个），再给 5 个碎片触发 5 合 1
    col.grantItem(firstWeapon.id, 1);
    col.items[firstWeapon.id].level = 5;
    col.items[firstWeapon.id].count = 11; // 先升 1 级(耗6)，再 5合1(耗5)
    expect(col.hasAnyEnhanceable('equip')).toBe(true);

    const summary = col.enhanceAll('equip');
    expect(summary.upgradedLevels).toBe(1);
    expect(summary.mergedCount).toBe(1);
    expect(col.getItemState(secondWeapon.id).unlocked).toBe(true);
  });

  it('装备与永久持有双加成正确叠加', () => {
    const col = new CollectionSystem();
    const base = col.getCombatBonuses();
    expect(base.weaponEquipAtkMult).toBe(1);

    const w = WEAPON_CATALOG[0];
    col.grantItem(w.id, 1);
    col.equipItem(w.id);

    const after = col.getCombatBonuses();
    expect(after.weaponEquipAtkMult).toBeGreaterThan(1);
    expect(after.ownedAtkMult).toBeGreaterThan(base.ownedAtkMult);
  });
});
