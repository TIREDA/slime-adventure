import { describe, expect, it } from 'vitest';
import { BattleEngine } from '../BattleEngine';
import { HttpPaymentAdapter, MockPaymentAdapter } from '../ShopSystem';

describe('ShopSystem 商业化商城核心与难度守恒校验', () => {
  it('首充包限购 1 次，解锁烈焰史莱姆并到账钻石与水晶；已拥有时折算水晶', async () => {
    const engine = new BattleEngine(null);
    const startGems = engine.gems;
    const startCrystals = engine.meta.crystals;

    const first = await engine.checkoutShopProduct('first_charge_flame', new MockPaymentAdapter('paid'));
    expect(first.ok).toBe(true);
    expect(engine.meta.slimes.flame.unlocked).toBe(true);
    expect(engine.meta.activeSlimeId).toBe('flame');
    expect(engine.gems).toBe(startGems + 1000);
    expect(engine.meta.crystals).toBe(startCrystals + 30);

    // 二次购买被限购拦截
    const second = await engine.checkoutShopProduct('first_charge_flame', new MockPaymentAdapter('paid'));
    expect(second.ok).toBe(false);

    // 另一账号已先用钻解锁烈焰史莱姆，再买首充应折算 80 水晶
    const engine2 = new BattleEngine(null);
    engine2.meta.slimes.flame.unlocked = true;
    const c2 = engine2.meta.crystals;
    const res2 = await engine2.checkoutShopProduct('first_charge_flame', new MockPaymentAdapter('paid'));
    expect(res2.ok).toBe(true);
    expect(engine2.meta.crystals).toBe(c2 + 30 + 80);
  });

  it('支付取消时不消耗限购也不发货', async () => {
    const engine = new BattleEngine(null);
    const startGems = engine.gems;
    const res = await engine.checkoutShopProduct('first_charge_flame', new MockPaymentAdapter('cancelled'));
    expect(res.ok).toBe(false);
    expect(engine.gems).toBe(startGems);
    expect(engine.shop.getPurchaseCount('first_charge_flame')).toBe(0);
    expect(engine.meta.slimes.flame.unlocked).toBe(false);
  });

  it('钻石直充每档仅首次触发双倍，第二次恢复单倍', async () => {
    const engine = new BattleEngine(null);
    const baseGems = engine.gems;

    expect(engine.shop.isFirstDoubleAvailable('gems_6')).toBe(true);
    await engine.checkoutShopProduct('gems_6');
    expect(engine.gems).toBe(baseGems + 600);
    expect(engine.shop.isFirstDoubleAvailable('gems_6')).toBe(false);

    await engine.checkoutShopProduct('gems_6');
    expect(engine.gems).toBe(baseGems + 600 + 300);
  });

  it('永恒祝福特权卡使三大祝福常驻生效、每日钥匙 +1 且离线扩展至 12h', async () => {
    const engine = new BattleEngine(null);
    const atkBefore = engine.stats.atk.toNumber();
    const keysBefore = engine.meta.dungeons.boss_rush.keys;

    await engine.checkoutShopProduct('privilege_eternal');
    expect(engine.shop.privileges.permanentBlessings).toBe(true);
    expect(engine.shop.getOfflineCapMinutes()).toBe(720);
    expect(engine.stats.atk.toNumber()).toBeGreaterThan(atkBefore);
    expect(engine.meta.dungeons.boss_rush.keys).toBe(keysBefore + 1);

    // 模拟跨天补钥匙时仍保持 +1 上限
    engine.meta.dungeons.boss_rush.keys = 0;
    engine.simulateNextDay();
    expect(engine.meta.dungeons.boss_rush.keys).toBe(4);
  });

  it('推关战令严格校验历史最高关卡门槛与进阶轨解锁状态', async () => {
    const engine = new BattleEngine(null);
    engine.maxStageReached = 4;

    expect(engine.claimStagePassMilestone(5, 'free').ok).toBe(false);

    engine.maxStageReached = 10;
    const free5 = engine.claimStagePassMilestone(5, 'free');
    expect(free5.ok).toBe(true);
    // 不可重复领取
    expect(engine.claimStagePassMilestone(5, 'free').ok).toBe(false);
    // 未买进阶轨不能领进阶
    expect(engine.claimStagePassMilestone(5, 'premium').ok).toBe(false);

    await engine.checkoutShopProduct('stage_pass_premium');
    const prem5 = engine.claimStagePassMilestone(5, 'premium');
    expect(prem5.ok).toBe(true);
    expect(engine.claimStagePassMilestone(15, 'premium').ok).toBe(false);
  });

  it('30 天钻石月卡支持续期叠加、跨天领取与 V5 存档完整持久化', async () => {
    const engine = new BattleEngine(null);
    await engine.checkoutShopProduct('monthly_card_30d');
    expect(engine.shop.monthlyCardDaysLeft).toBe(30);

    const claim1 = engine.claimMonthlyCardDaily();
    expect(claim1.ok).toBe(true);
    expect(engine.shop.monthlyCardDaysLeft).toBe(29);
    // 同日不可重复领
    expect(engine.claimMonthlyCardDaily().ok).toBe(false);

    // 模拟跨天
    engine.simulateNextDay();
    const claim2 = engine.claimMonthlyCardDaily();
    expect(claim2.ok).toBe(true);
    expect(engine.shop.monthlyCardDaysLeft).toBe(28);

    // V5 存档往返
    const saved = engine.exportSave();
    const restored = new BattleEngine(saved);
    expect(restored.shop.monthlyCardDaysLeft).toBe(28);
    expect(restored.shop.canClaimMonthlyCardDaily()).toBe(false);
  });

  it('支持购买幽灵船长礼包与绯红女武神礼包解锁限定史莱姆，且 HttpPaymentAdapter 可正常验单', async () => {
    const engine = new BattleEngine(null);
    expect(engine.meta.slimes.captain.unlocked).toBe(false);
    expect(engine.meta.slimes.valkyrie.unlocked).toBe(false);

    const fakeFetch: typeof fetch = async (url) => {
      const endpoint = String(url);
      if (endpoint.includes('/create')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ status: 'paid', gatewayOrderId: 'GW-1001' }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ status: 'paid' }),
      } as Response;
    };

    const httpAdapter = new HttpPaymentAdapter({
      createOrderUrl: 'https://pay.example.test/create',
      verifyOrderUrl: 'https://pay.example.test/verify',
      fetchImpl: fakeFetch,
    });

    const capRes = await engine.checkoutShopProduct('pack_captain', httpAdapter);
    expect(capRes.ok).toBe(true);
    expect(engine.meta.slimes.captain.unlocked).toBe(true);
    expect(await engine.checkoutShopProduct('pack_captain', httpAdapter)).toMatchObject({ ok: false });

    const valRes = await engine.checkoutShopProduct('pack_valkyrie', new MockPaymentAdapter('paid'));
    expect(valRes.ok).toBe(true);
    expect(engine.meta.slimes.valkyrie.unlocked).toBe(true);

    const failFetch: typeof fetch = async () => ({ ok: false, status: 502 } as Response);
    const failAdapter = new HttpPaymentAdapter({
      createOrderUrl: 'https://pay.example.test/create',
      verifyOrderUrl: 'https://pay.example.test/verify',
      fetchImpl: failFetch,
    });
    const failedOrder = await engine.checkoutShopProduct('gems_6', failAdapter);
    expect(failedOrder.ok).toBe(false);
    expect(failedOrder.payment?.status).toBe('failed');
  });
});
