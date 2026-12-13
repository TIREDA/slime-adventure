import { describe, expect, it } from 'vitest';
import { BigNumber } from '../BigNumber';
import {
  calculatePurchasePlan,
  computeHeroStats,
  createInitialStatLevels,
  getUpgradeCost,
} from '../GrowthSystem';

describe('GrowthSystem', () => {
  it('初始属性计算合理且满足边界上限', () => {
    const init = createInitialStatLevels();
    const stats = computeHeroStats(init);
    expect(stats.atk.toNumber()).toBe(10);
    expect(stats.maxHp.toNumber()).toBe(90);
    expect(stats.aspd).toBeGreaterThan(0);
    expect(stats.critRate).toBeGreaterThan(0);

    // 超出上限等级应被截断到安全值
    const maxed = computeHeroStats({
      ...init,
      aspd: 9999,
      critRate: 9999,
    });
    expect(maxed.aspd).toBeLessThanOrEqual(5.5);
    expect(maxed.critRate).toBeLessThanOrEqual(1);
  });

  it('批量购买费用与逐级累加费用一致', () => {
    let manualSum = BigNumber.ZERO;
    for (let lv = 1; lv <= 10; lv++) {
      manualSum = manualSum.add(getUpgradeCost('atk', lv, 1));
    }
    const plan = calculatePurchasePlan('atk', 1, BigNumber.from(1e9), 10);
    expect(plan.levelsToBuy).toBe(10);
    expect(plan.canAfford).toBe(true);
    const diff = Math.abs(plan.cost.toNumber() - manualSum.toNumber());
    expect(diff).toBeLessThanOrEqual(10);
  });

  it('MAX 购买模式在金币有限时返回最大可负担等级', () => {
    const cost2 = getUpgradeCost('atk', 1, 2);
    const budget = cost2.add(1);
    const plan = calculatePurchasePlan('atk', 1, budget, 'MAX');
    expect(plan.canAfford).toBe(true);
    expect(plan.levelsToBuy).toBe(2);
    expect(plan.cost.lte(budget)).toBe(true);
  });

  it('满级属性不再允许购买', () => {
    const plan = calculatePurchasePlan('aspd', 200, BigNumber.from(1e12), 1);
    expect(plan.isMaxed).toBe(true);
    expect(plan.levelsToBuy).toBe(0);
    expect(plan.canAfford).toBe(false);
  });
});
