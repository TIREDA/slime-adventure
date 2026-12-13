import { describe, expect, it } from 'vitest';
import { BattleAnalytics, diagnoseMultipliers } from '../BattleAnalytics';
import { BattleEngine } from '../BattleEngine';
import { BigNumber } from '../BigNumber';
import { SaveDataV6 } from '../SaveProtocol';
import { WEAPON_CATALOG } from '../../data/catalog';

describe('Phase 6A: 伤害诊断、全局配装预设与轻托管', () => {
  it('BattleAnalytics 能正确统计近 30 秒伤害构成与首领峰值秒伤', () => {
    const analytics = new BattleAnalytics();
    analytics.advance(10);
    analytics.recordDamage('hero', BigNumber.from(600));
    analytics.recordDamage('skill', BigNumber.from(300));
    analytics.recordDamage('companion', BigNumber.from(100));

    const snap = analytics.getSnapshot();
    expect(snap.rolling.totalDamage.toNumber()).toBe(1000);
    expect(snap.rolling.dps.toNumber()).toBe(100);
    const heroBucket = snap.rolling.buckets.find((b) => b.bucket === 'hero')!;
    const skillBucket = snap.rolling.buckets.find((b) => b.bucket === 'skill')!;
    expect(heroBucket.share).toBeCloseTo(0.6, 2);
    expect(skillBucket.share).toBeCloseTo(0.3, 2);

    // 首领战统计
    analytics.startBossFight('狂暴哥布林王');
    analytics.advance(5);
    analytics.recordDamage('slime_ult', BigNumber.from(2500));
    analytics.finishBossFight();

    const bossSnap = analytics.getSnapshot();
    expect(bossSnap.boss).not.toBeNull();
    expect(bossSnap.boss!.bossName).toBe('狂暴哥布林王');
    expect(bossSnap.boss!.active).toBe(false);
    expect(bossSnap.peakBossDps.toNumber()).toBe(500);
  });

  it('diagnoseMultipliers 返回全部 6 大乘区并识别短板项', () => {
    const res = diagnoseMultipliers({
      m1_baseAtk: BigNumber.from(5000),
      m2_equipAndCatalog: 12,
      m3_slimeLegion: 4,
      m4_endgameBuild: 1.0, // 明显短板
      m5_bossMult: 2.5,
      m6_tempBuff: 1.5,
      maxStageReached: 25,
    });
    expect(res.items).toHaveLength(6);
    expect(res.weakest.id).toBe('m4');
  });

  it('全局 BD 预设遵守解锁门控、支持保存/切换，并过滤未解锁或非法 ID', () => {
    const engine = new BattleEngine(null);
    // 1-1 未解锁
    expect(engine.saveBuildLoadout(0).ok).toBe(false);

    // 推到 1-10 解锁方案 1/2，方案 3 仍锁定
    engine.maxStageReached = 10;
    expect(engine.saveBuildLoadout(2).ok).toBe(false);

    // 解锁两把武器、两只史莱姆、两个技能
    const w0 = WEAPON_CATALOG[0].id;
    const w1 = WEAPON_CATALOG[1].id;
    engine.collection.items[w0] = { unlocked: true, level: 5, count: 0 };
    engine.collection.items[w1] = { unlocked: true, level: 5, count: 0 };
    engine.collection.items['frost'] = { unlocked: true, level: 3, count: 0 };
    engine.meta.slimes['frost'].unlocked = true;
    engine.endgame.relicLevels['rel_coin_atk'] = 2;
    engine.endgame.relicLevels['rel_coin_gold'] = 2;

    engine.collection.equippedWeaponId = w0;
    engine.collection.equippedSkills = ['barrage'];
    engine.meta.activeSlimeId = 'emerald';
    engine.endgame.equippedRelics.coin = 'rel_coin_atk';
    expect(engine.saveBuildLoadout(0, '推关方案').ok).toBe(true);

    engine.collection.equippedWeaponId = w1;
    engine.collection.equippedSkills = ['barrage', 'frost'];
    engine.meta.activeSlimeId = 'frost';
    engine.endgame.equippedRelics.coin = 'rel_coin_gold';
    expect(engine.saveBuildLoadout(1, '清杂方案').ok).toBe(true);

    // 切回方案 0
    const sw = engine.applyBuildLoadout(0);
    expect(sw.ok).toBe(true);
    expect(engine.collection.equippedWeaponId).toBe(w0);
    expect(engine.collection.equippedSkills).toEqual(['barrage']);
    expect(engine.meta.activeSlimeId).toBe('emerald');
    expect(engine.endgame.equippedRelics.coin).toBe('rel_coin_atk');

    // 注入非法/未解锁 ID，切换时应自动过滤
    engine.loadouts.slots[1]!.activeSlimeId = 'genesis'; // 未解锁
    engine.loadouts.slots[1]!.weaponId = 'wp_not_exist';
    engine.applyBuildLoadout(1);
    expect(engine.meta.activeSlimeId).toBe('emerald'); // 保持原已解锁主战，不越权
    expect(engine.collection.equippedWeaponId).toBe(w0); // 非法武器被忽略
  });

  it('自动重试首领在刷金循环下支持升级触发与 60 秒定时触发', () => {
    const engine = new BattleEngine(null);
    engine.isLooping = true;
    engine.gold = BigNumber.from(1_000_000);
    expect(engine.toggleAutoRetryBoss()).toBe(true);

    // 升级属性应立刻触发挑战首领
    expect(engine.upgradeStat('atk', 1)).toBe(true);
    expect(engine.phase).toBe('BOSS_FIGHT');
    expect(engine.isLooping).toBe(false);

    // 再次进入刷金循环，累计 60 秒后自动发起挑战
    engine.phase = 'FIGHTING';
    engine.isLooping = true;
    for (let i = 0; i < 610; i++) {
      engine.tick(0.1);
      if (engine.getSnapshot().phase === 'BOSS_FIGHT') break;
    }
    expect(engine.getSnapshot().phase).toBe('BOSS_FIGHT');
  });

  it('V6 存档无损兼容旧档并持久化配装方案与自动重试开关', () => {
    const engine = new BattleEngine(null);
    engine.maxStageReached = 20;
    engine.toggleAutoRetryBoss();
    engine.saveBuildLoadout(2, '魔塔专用');

    const saved = engine.exportSave();
    expect(saved.version).toBe(6);
    expect(saved.idleOptions?.autoRetryBoss).toBe(true);
    expect(saved.loadouts?.slots[2]?.name).toBe('魔塔专用');

    // 读回新引擎
    const restored = new BattleEngine(saved);
    expect(restored.autoRetryBoss).toBe(true);
    expect(restored.loadouts.slots[2]?.name).toBe('魔塔专用');

    // 老 V6 存档（不含 loadouts 与 idleOptions）也应无损读取
    const legacyV6: SaveDataV6 = { ...saved };
    delete legacyV6.loadouts;
    delete legacyV6.idleOptions;
    const legacyEngine = new BattleEngine(legacyV6);
    expect(legacyEngine.autoRetryBoss).toBe(false);
    expect(legacyEngine.loadouts.slots).toEqual([null, null, null]);
  });
});
