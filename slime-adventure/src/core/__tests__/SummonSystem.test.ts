import { describe, expect, it, vi } from 'vitest';
import { BattleEngine } from '../BattleEngine';
import { getPoolDropTable, getPoolWishlistCandidates } from '../CollectionSystem';
import { RARITY_MAP } from '../../data/catalog';

describe('SummonSystem 召唤核心逻辑与数据契约', () => {
  it('三池 Lv.1~Lv.10 概率公示表严格归一化为 100%', () => {
    for (const pool of ['equip', 'skill', 'companion'] as const) {
      for (let lv = 1; lv <= 10; lv++) {
        const table = getPoolDropTable(pool, lv);
        const sum = table.reduce((acc, row) => acc + row.probability, 0);
        expect(sum).toBeCloseTo(1, 6);
      }
    }
  });

  it('心愿单需卡池 Lv.5 解锁，且仅接受传说及以上品质目标', () => {
    const engine = new BattleEngine(null);
    const candidates = getPoolWishlistCandidates('equip');
    expect(candidates.length).toBeGreaterThan(0);

    // Lv.1 不允许设置心愿单
    expect(engine.setSummonWishlist('equip', candidates[0].id).ok).toBe(false);

    // 提升至 Lv.5 后允许设置合法目标，拒绝低阶物品
    engine.collection.pools.equip.level = 5;
    expect(engine.setSummonWishlist('equip', 'w_wood').ok).toBe(false);
    expect(engine.setSummonWishlist('equip', candidates[0].id).ok).toBe(true);
    expect(engine.summon.getPoolMeta('equip').wishlistItemId).toBe(candidates[0].id);

    // 允许清空
    expect(engine.setSummonWishlist('equip', null).ok).toBe(true);
    expect(engine.summon.getPoolMeta('equip').wishlistItemId).toBeNull();
  });

  it('100 抽必出传说保底与 300 抽必出神话保底准确触发并重置', () => {
    const engine = new BattleEngine(null);
    engine.gems = 10000;

    // 预置装备池 99 抽未出金，下 1 抽必出传说及以上且重置金保底
    engine.summon.updatePity('equip', 99, 99);
    const resLegend = engine.pullGachaDetailed('equip', 1);
    expect(resLegend).not.toBeNull();
    expect(RARITY_MAP[resLegend!.items[0].rarity].order).toBeGreaterThanOrEqual(RARITY_MAP.legendary.order);
    expect(engine.summon.getPoolMeta('equip').pityLegend).toBe(0);

    // 预置装备池 299 抽未出红，下 1 抽必出神话及以上且同时重置红/金保底
    engine.summon.updatePity('equip', 50, 299);
    const resMythic = engine.pullGachaDetailed('equip', 1);
    expect(resMythic).not.toBeNull();
    expect(RARITY_MAP[resMythic!.items[0].rarity].order).toBeGreaterThanOrEqual(RARITY_MAP.mythic.order);
    expect(['mythic', 'exotic']).toContain(resMythic!.animationTier);
    expect(engine.summon.getPoolMeta('equip').pityMythic).toBe(0);
    expect(engine.summon.getPoolMeta('equip').pityLegend).toBe(0);
  });

  it('低级池保底只提升至保底品质，不给未开放的彩色品质附加权重', () => {
    const engine = new BattleEngine(null);
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.99999);
    try {
      for (const [level, expected] of [[1, 'legendary'], [4, 'legendary'], [5, 'mythic'], [7, 'exotic']] as const) {
        engine.collection.pools.equip.level = level;
        const [item] = engine.collection.rollGacha('equip', 1, { pityLegend: 99 });
        expect(item.rarity).toBe(expected);
      }
    } finally {
      random.mockRestore();
    }
  });

  it('每日免费抽同日限 1 次，模拟跨天后恢复可抽', () => {
    const engine = new BattleEngine(null);
    const first = engine.pullDailyFreeGacha('skill');
    expect(first).not.toBeNull();
    expect(first!.isFreePull).toBe(true);
    expect(first!.spentGems).toBe(0);

    // 同日第二次返回 null
    expect(engine.pullDailyFreeGacha('skill')).toBeNull();

    // 模拟跨天后恢复
    engine.simulateNextDay();
    const nextDay = engine.pullDailyFreeGacha('skill');
    expect(nextDay).not.toBeNull();
  });

  it('召唤券优先抵扣，并派发 summonCompleted 表现事件与 V5 持久化', () => {
    const engine = new BattleEngine(null);
    engine.gems = 0;
    engine.addSummonTickets('equip', 11);

    let eventCount = 0;
    engine.events.on('summonCompleted', (summary) => {
      eventCount += 1;
      expect(summary.usedTickets).toBe(11);
      expect(summary.spentGems).toBe(0);
    });

    const summary = engine.pullGachaDetailed('equip', 11);
    expect(summary).not.toBeNull();
    expect(eventCount).toBe(1);
    expect(engine.summon.tickets.equip).toBe(0);

    // 极速开关与保底进度通过 V5 存档完整往返
    engine.toggleSummonFastMode();
    engine.addSummonTickets('companion', 5);
    const saved = engine.exportSave();
    const restored = new BattleEngine(saved);
    expect(restored.summon.fastMode).toBe(true);
    expect(restored.summon.tickets.companion).toBe(5);
    expect(restored.summon.getPoolMeta('equip').pityMythic).toBe(engine.summon.getPoolMeta('equip').pityMythic);
  });
});
