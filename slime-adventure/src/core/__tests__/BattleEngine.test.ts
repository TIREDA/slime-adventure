import { describe, expect, it } from 'vitest';
import { BattleEngine, SaveDataV1, SaveDataV6 } from '../BattleEngine';
import { isSupportedSave } from '../SaveProtocol';
import { EndgameSystem, RELIC_CATALOG, RESEARCH_CATALOG } from '../EndgameSystem';

describe('BattleEngine 存档兼容与核心流转', () => {
  it('页面读取和导入接受真实 V6 存档，拒绝缺失基础数据及未知版本', () => {
    const save = new BattleEngine(null).exportSave();
    expect(isSupportedSave(JSON.parse(JSON.stringify(save)))).toBe(true);
    expect(isSupportedSave({ version: 6 })).toBe(false);
    expect(isSupportedSave({ ...save, version: 7 })).toBe(false);
  });

  it('狂怒祝福到期时立即恢复面板攻击力', () => {
    const engine = new BattleEngine(null);
    const before = engine.getSnapshot().stats.atk.format();
    engine.activateBlessing('atk');
    expect(engine.getSnapshot().stats.atk.format()).not.toBe(before);
    engine.meta.blessings.atk.remainingSec = 0.05;
    engine.tick(0.1);
    expect(engine.getSnapshot().stats.atk.format()).toBe(before);
  });

  it('兼容 V1 旧存档并升级导出为 V6', () => {
    const v1: SaveDataV1 = {
      version: 1,
      savedAt: Date.now() - 60_000,
      stageIndex: 5,
      isLooping: true,
      gold: { m: 5, e: 4 },
      gems: 1200,
      statLevels: { atk: 15, hp: 12, hpRegen: 8, aspd: 5, critRate: 10, critDmg: 6 },
    };

    const engine = new BattleEngine(v1);
    expect(engine.stageIndex).toBe(5);
    expect(engine.maxStageReached).toBe(5);
    expect(engine.isLooping).toBe(true);
    expect(engine.gems).toBe(1200);
    expect(engine.gold.toNumber()).toBeCloseTo(50_000, 0);

    const exported: SaveDataV6 = engine.exportSave();
    expect(exported.version).toBe(6);
    expect(exported.stageIndex).toBe(5);
    expect(exported.maxStageReached).toBe(5);
    expect(exported.endgame).toBeDefined();
    expect(exported.meta).toBeDefined();
    expect(exported.shop).toBeDefined();
    expect(exported.shop?.monthlyCardDaysLeft).toBe(0);
    expect(exported.summon).toBeDefined();
    expect(exported.summon?.fastMode).toBe(false);
  });

  it('V5 存档持有 12h 离线特权时离线收益上限扩展至 720 分钟', () => {
    const base = new BattleEngine(null).exportSave();
    const tenHoursAgo = Date.now() - 10 * 60 * 60_000;

    const normalEngine = new BattleEngine({ ...base, savedAt: tenHoursAgo, stageIndex: 6, maxStageReached: 8 });
    expect(normalEngine.pendingOfflineReward?.minutes).toBe(480);
    expect(normalEngine.maxStageReached).toBe(8);

    const vipEngine = new BattleEngine({
      ...base,
      savedAt: tenHoursAgo,
      stageIndex: 6,
      maxStageReached: 8,
      shop: {
        purchaseCounts: {},
        firstDoubleUsed: {},
        privileges: { permanentBlessings: true, offlineCap12h: true, extraDailyKey: true },
        monthlyCardDaysLeft: 0,
        monthlyCardLastClaimDay: null,
        passPremiumUnlocked: false,
        passFreeClaimed: [],
        passPremiumClaimed: [],
        permStatBadges: {},
        dayOffset: 0,
      },
    });
    expect(vipEngine.pendingOfflineReward?.minutes).toBe(600);
    expect(vipEngine.exportSave().shop?.privileges.offlineCap12h).toBe(true);
  });

  it('离线超过 2 分钟生成离线宝箱，领取后清空并增加金币', () => {
    const v1: SaveDataV1 = {
      version: 1,
      savedAt: Date.now() - 30 * 60_000, // 30 分钟前
      stageIndex: 3,
      isLooping: false,
      gold: { m: 1, e: 2 },
      gems: 200,
      statLevels: { atk: 5, hp: 5, hpRegen: 5, aspd: 5, critRate: 5, critDmg: 5 },
    };
    const engine = new BattleEngine(v1);
    expect(engine.pendingOfflineReward).not.toBeNull();
    expect(engine.pendingOfflineReward!.minutes).toBeGreaterThanOrEqual(29);

    const beforeGold = engine.gold;
    const claimed = engine.claimOfflineReward();
    expect(claimed).toBe(true);
    expect(engine.pendingOfflineReward).toBeNull();
    expect(engine.gold.gt(beforeGold)).toBe(true);
  });

  it('EndgameSystem 乘区在升级遗物、科研或洗练特性后实时更新', () => {
    const endgame = new EndgameSystem();
    const initial = endgame.getMultipliers();
    expect(initial.atkMult).toBeGreaterThanOrEqual(1);

    // 升级一个攻击遗物
    const atkRelic = RELIC_CATALOG.find((r) => r.effectType === 'atk')!;
    const ok = endgame.unlockOrUpgradeRelic(atkRelic.id, 999);
    expect(ok.ok).toBe(true);
    endgame.equipRelic(atkRelic.id);
    const afterRelic = endgame.getMultipliers();
    expect(afterRelic.atkMult).toBeGreaterThan(initial.atkMult);

    // 升级科研树
    endgame.ore = 999;
    const atkRes = RESEARCH_CATALOG.find((r) => r.stat === 'atk')!;
    expect(endgame.upgradeResearch(atkRes.id).ok).toBe(true);
    const afterRes = endgame.getMultipliers();
    expect(afterRes.atkMult).toBeGreaterThan(afterRelic.atkMult);
  });

  it('主角普攻弹道携带当前穿戴武器的 projectileTemplate', () => {
    const engine = new BattleEngine(null);
    engine.collection.grantItem('wp_flame_skill', 1);
    engine.collection.equipItem('wp_flame_skill');

    for (let i = 0; i < 200 && !engine.projectiles.some((p) => p.source === 'hero'); i++) {
      engine.tick(0.05);
    }

    const heroProj = engine.projectiles.find((p) => p.source === 'hero');
    expect(heroProj).toBeDefined();
    expect(heroProj?.template).toBe('laser');
  });
});

