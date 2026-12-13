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

  it('满级属性不再允许购买，且暴击率 Lv.200 精准达到 100%', () => {
    const planAspd = calculatePurchasePlan('aspd', 200, BigNumber.from(1e12), 1);
    expect(planAspd.isMaxed).toBe(true);
    expect(planAspd.levelsToBuy).toBe(0);
    expect(planAspd.canAfford).toBe(false);

    const planCrit = calculatePurchasePlan('critRate', 200, BigNumber.from(1e12), 1);
    expect(planCrit.isMaxed).toBe(true);
    expect(planCrit.levelsToBuy).toBe(0);
    expect(planCrit.canAfford).toBe(false);

    const stats = computeHeroStats({ ...createInitialStatLevels(), critRate: 200, aspd: 200 });
    expect(stats.critRate).toBe(1);
    expect(stats.aspd).toBe(2.99);
  });

  it('新斜率下 ×100 批量购买费用与逐级累加一致', () => {
    let manualSum = BigNumber.ZERO;
    for (let lv = 1; lv <= 100; lv++) {
      manualSum = manualSum.add(getUpgradeCost('atk', lv, 1));
    }
    const plan = calculatePurchasePlan('atk', 1, BigNumber.from(1e12), 100);
    expect(plan.levelsToBuy).toBe(100);
    expect(plan.canAfford).toBe(true);
    const ratio = plan.cost.toNumber() / manualSum.toNumber();
    expect(ratio).toBeGreaterThan(0.99);
    expect(ratio).toBeLessThan(1.01);
  });
});
