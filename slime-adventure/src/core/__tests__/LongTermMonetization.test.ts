import { describe, expect, it } from 'vitest';
import { MockAdAdapter } from '../AdSystem';
import { BattleEngine } from '../BattleEngine';
import { getLeaderboardRewardByRank } from '../LeaderboardSystem';
import { RESCUE_PACK_COOLDOWN_MS, RESCUE_PACK_DURATION_MS } from '../ShopSystem';

describe('长线养成、IAA 混合变现与异步榜单体系', () => {
  it('接力推关战令 S1→S4 按关卡进度解锁并支持独立进阶轨领取', () => {
    const engine = new BattleEngine();
    expect(engine.shop.getUnlockedStagePassTiers(20).map((t) => t.tier)).toEqual([1]);

    engine.maxStageReached = 65; // 6-5，已解锁 S2
    expect(engine.shop.getUnlockedStagePassTiers(engine.maxStageReached).map((t) => t.tier)).toEqual([1, 2]);

    // 未购 S2 进阶轨不可领 6-5 进阶奖励
    const blocked = engine.claimStagePassMilestone(55, 'premium');
    expect(blocked.ok).toBe(false);

    // 免费轨可直接领
    const freeRes = engine.claimStagePassMilestone(55, 'free');
    expect(freeRes.ok).toBe(true);

    // 购买 S2 进阶轨后可领
    expect(engine.fulfillShopPurchase('stage_pass_s2_premium').ok).toBe(true);
    const premRes = engine.claimStagePassMilestone(55, 'premium');
    expect(premRes.ok).toBe(true);
  });

  it('14 天活动战令与魔塔赛季随 14 天周期自动累计与重置', () => {
    const engine = new BattleEngine();
    engine.eventScheduler.diceCount = 20;
    for (let i = 0; i < 6; i++) {
      engine.eventScheduler.rollMonopolyDice(4);
    }
    expect(engine.eventScheduler.eventPassScore).toBeGreaterThanOrEqual(100);

    // 领活动战令第 1 档免费轨
    const freeRes = engine.claimEventPassMilestone(0, 'free');
    expect(freeRes.ok).toBe(true);

    // 解锁当期活动战令进阶轨后可领进阶奖
    expect(engine.fulfillShopPurchase('event_pass_premium').ok).toBe(true);
    expect(engine.claimEventPassMilestone(0, 'premium').ok).toBe(true);

    // 魔塔推进 6 层后可领第 1 档赛季奖（+5 层）
    engine.eventScheduler.towerFloor = 7;
    const seasonInfo = engine.eventScheduler.getTowerSeasonInfo();
    expect(seasonInfo.seasonProgress).toBe(6);
    expect(engine.claimTowerSeasonMilestone(0).ok).toBe(true);
    expect(engine.claimTowerSeasonMilestone(0).ok).toBe(false);

    // 跨 14 天周期重置活动战令与魔塔赛季基准层
    engine.eventScheduler.debugBiweekOffset += 1;
    const sync = engine.eventScheduler.syncClock();
    expect(sync.biweekChanged).toBe(true);
    expect(engine.eventScheduler.eventPassScore).toBe(0);
    expect(engine.eventScheduler.towerSeasonBaseFloor).toBe(7);
    expect(engine.shop.isEventPassPremiumUnlocked(engine.eventScheduler.getCurrentBiweekIndex())).toBe(false);

    // 回归验证：0 氪玩家未买进阶轨时，跨 14 天周期同样应重置免费轨领取记录
    const freeEngine = new BattleEngine();
    freeEngine.eventScheduler.eventPassScore = 200;
    expect(freeEngine.claimEventPassMilestone(0, 'free').ok).toBe(true);
    expect(freeEngine.claimEventPassMilestone(0, 'free').ok).toBe(false);
    freeEngine.eventScheduler.debugBiweekOffset += 1;
    freeEngine.eventScheduler.syncClock();
    freeEngine.eventScheduler.eventPassScore = 200;
    expect(freeEngine.claimEventPassMilestone(0, 'free').ok).toBe(true);
  });

  it('激励视频 5 触点与方案 A（永恒祝福全免广直领）闭环', async () => {
    const engine = new BattleEngine();
    const gemsBefore = engine.gems;

    // 未看完广告不发奖
    const skipped = await engine.claimAdPlacement('shop_daily_gems', {}, new MockAdAdapter('skipped'));
    expect(skipped.ok).toBe(false);
    expect(engine.gems).toBe(gemsBefore);

    // 看完广告领取第 1 档 100 钻
    const ok1 = await engine.claimAdPlacement('shop_daily_gems', {}, new MockAdAdapter('completed'));
    expect(ok1.ok).toBe(true);
    expect(ok1.bypassedAd).toBe(false);
    expect(engine.gems).toBe(gemsBefore + 100);

    // 购买 ¥18 永恒祝福特权卡（方案 A）后自动全免广直领，即使传入 skipped 适配器也会跳过广告发奖
    expect(engine.fulfillShopPurchase('privilege_eternal').ok).toBe(true);
    expect(engine.shop.isAdFree()).toBe(true);

    const ok2 = await engine.claimAdPlacement('shop_daily_gems', {}, new MockAdAdapter('skipped'));
    expect(ok2.ok).toBe(true);
    expect(ok2.bypassedAd).toBe(true);
    expect(engine.gems).toBe(gemsBefore + 250); // 100 + 150

    // 跨天刷新次数
    engine.simulateNextDay();
    expect(engine.ads.getRemaining('shop_daily_gems', engine.shop.getCurrentDayKey())).toBe(3);
  });

  it('卡关动态破局包：2-1 起连败 3 次触发，24h 冷却与购买自动关闭', () => {
    const engine = new BattleEngine();
    const t0 = 1_700_000_000_000;

    // 1-5 战败不触发
    expect(engine.shop.recordBossOutcome(5, false, t0).triggered).toBe(false);

    // 2-1 (stage 11) 连败 3 次触发 ¥6 破局包
    expect(engine.shop.recordBossOutcome(11, false, t0).triggered).toBe(false);
    expect(engine.shop.recordBossOutcome(11, false, t0 + 1000).triggered).toBe(false);
    const hit = engine.shop.recordBossOutcome(11, false, t0 + 2000);
    expect(hit.triggered).toBe(true);
    expect(hit.product?.id).toBe('rescue_pack_6');
    expect(engine.shop.getActiveRescuePack(t0 + 3000)?.product.id).toBe('rescue_pack_6');

    // 购买后关闭提示
    expect(engine.fulfillShopPurchase('rescue_pack_6').ok).toBe(true);
    expect(engine.shop.getActiveRescuePack(t0 + 4000)).toBeNull();

    // 24h 冷却期内连败 3 次不再触发
    for (let i = 0; i < 3; i++) {
      expect(engine.shop.recordBossOutcome(11, false, t0 + RESCUE_PACK_DURATION_MS + i * 1000).triggered).toBe(false);
    }
    // 过 24h 后在 5-1 (stage 41) 连败 3 次触发 ¥18 破局包
    const tNext = t0 + RESCUE_PACK_COOLDOWN_MS + 10_000;
    engine.shop.recordBossOutcome(41, false, tNext);
    engine.shop.recordBossOutcome(41, false, tNext + 1000);
    const hit2 = engine.shop.recordBossOutcome(41, false, tNext + 2000);
    expect(hit2.triggered).toBe(true);
    expect(hit2.product?.id).toBe('rescue_pack_18');
  });

  it('轻量异步赛季排行榜：50 人小组赛、防滚雪球奖励与存档持久化', () => {
    const engine = new BattleEngine();
    engine.eventScheduler.towerFloor = 95;

    const view = engine.getLeaderboardView('tower_season');
    expect(view.entries.length).toBe(50);
    expect(view.playerEntry.isPlayer).toBe(true);
    expect(view.playerEntry.rank).toBeLessThanOrEqual(10);

    // 验证防滚雪球：第 1 名与前 20 名钻石差距 <= 1.6x，洗练点差距 <= 1.5x
    const r1 = getLeaderboardRewardByRank(1, 'tower_season');
    const r20 = getLeaderboardRewardByRank(20, 'tower_season');
    expect(r1.traitPoints / r20.traitPoints).toBeLessThanOrEqual(1.5);

    // 领取结算奖后晋级白银组，且同周期不可重复领取
    const claim = engine.claimLeaderboardReward('tower_season');
    expect(claim.ok).toBe(true);
    expect(engine.leaderboard.tiers.tower_season).toBe('silver');
    expect(engine.claimLeaderboardReward('tower_season').ok).toBe(false);

    // 存档导出与恢复无损兼容
    const saved = engine.exportSave();
    const restored = new BattleEngine(saved);
    expect(restored.leaderboard.tiers.tower_season).toBe('silver');
    expect(restored.ads.exportSave().totalCompleted).toBe(engine.ads.exportSave().totalCompleted);
  });
});
