import { describe, expect, it } from 'vitest';
import { AchievementSystem } from '../AchievementSystem';
import { BattleEngine } from '../BattleEngine';
import { BigNumber } from '../BigNumber';
import {
  ACHIEVEMENT_CHAINS,
  HONOR_RANKS,
  SINGLE_ACHIEVEMENTS,
  TITLE_CATALOG,
} from '../../data/achievements';
import { isFeatureUnlocked } from '../UnlockSystem';

describe('AchievementSystem 长期成就与荣誉段位系统', () => {
  it('配置表结构完整：24条长线、12条高光/隐藏、10阶荣誉段位与12称号', () => {
    expect(ACHIEVEMENT_CHAINS.length).toBe(24);
    expect(SINGLE_ACHIEVEMENTS.length).toBe(12);
    expect(HONOR_RANKS.length).toBe(10);
    expect(TITLE_CATALOG.length).toBe(12);

    const totalChainTiers = ACHIEVEMENT_CHAINS.reduce((s, c) => s + c.tiers.length, 0);
    expect(totalChainTiers).toBeGreaterThanOrEqual(120);

    // 段位所需点数严格递增
    for (let i = 1; i < HONOR_RANKS.length; i++) {
      expect(HONOR_RANKS[i].requiredPoints).toBeGreaterThan(HONOR_RANKS[i - 1].requiredPoints);
    }

    // 所有隐藏成就均提供线索
    const hiddenList = SINGLE_ACHIEVEMENTS.filter((s) => s.hidden);
    expect(hiddenList.length).toBe(6);
    for (const h of hiddenList) {
      expect(h.clue && h.clue.length > 0).toBe(true);
    }
  });

  it('支持多阶递进、一次跨多阶解锁、BigNumber 极限纪录与防重复领取', () => {
    const sys = new AchievementSystem(null);
    sys.increment('kills', 60_000); // 跨越 500 / 5K / 50K 三阶
    sys.recordSingleHit(new BigNumber(2.5, 9)); // 2.5B，跨越 100K / 10M / 1B 三阶

    const newly = sys.syncMetrics({ maxStage: 25 }, false);
    expect(newly.length).toBeGreaterThanOrEqual(8);
    expect(sys.unlockedTiers['chain_kills']).toBe(3);
    expect(sys.unlockedTiers['chain_max_hit']).toBe(3);
    expect(sys.unlockedTiers['chain_stage']).toBe(2); // 1-10, 2-10

    // 逐阶领取
    const r1 = sys.claimChain('chain_kills');
    expect(r1?.gems).toBe(200);
    expect(sys.claimedTiers['chain_kills']).toBe(1);

    // 再次一键全领，自动领取剩余阶段及随点数晋升的段位大礼
    const beforePoints = sys.getPoints();
    const { claimedCount, reward } = sys.claimAll();
    expect(claimedCount).toBeGreaterThan(0);
    expect((reward.gems ?? 0)).toBeGreaterThan(0);
    expect(sys.getPoints()).toBeGreaterThan(beforePoints);

    // 重复全领应为 0
    const second = sys.claimAll();
    expect(second.claimedCount).toBe(0);
  });

  it('隐藏彩蛋未达成前屏蔽真名并显示线索，达成后自动揭晓且解锁对应称号', () => {
    const sys = new AchievementSystem(null);
    const before = sys.getSingleViews({}).find((v) => v.id === 'secret_fakeout')!;
    expect(before.revealed).toBe(false);
    expect(before.name).toBe('？？？');
    expect(before.desc).toContain('线索：');
    expect(sys.equipTitle('title_fakeout')).toBe(false);

    sys.increment('fakeoutCount', 1);
    const newly = sys.syncMetrics({}, false);
    expect(newly.some((n) => n.id === 'secret_fakeout' && n.isHidden)).toBe(true);

    const after = sys.getSingleViews({}).find((v) => v.id === 'secret_fakeout')!;
    expect(after.revealed).toBe(true);
    expect(after.name).toBe('欧皇降世');
    expect(after.claimable).toBe(true);

    expect(sys.isTitleUnlocked('title_fakeout')).toBe(true);
    expect(sys.equipTitle('title_fakeout')).toBe(true);
    expect(sys.getEquippedTitle()?.name).toBe('奇迹见证者');
  });

  it('BattleEngine 集成：1-5 解锁、老存档静默追溯、纯荣誉零数值通胀与存档无损往返', () => {
    expect(isFeatureUnlocked('achievements', 4)).toBe(false);
    expect(isFeatureUnlocked('achievements', 5)).toBe(true);

    // 1. 构造一份无 achievements 字段的旧 V6 存档，模拟老玩家升级
    const base = new BattleEngine();
    base.maxStageReached = 25;
    base.stageIndex = 25;
    base.endgame.mineDepth = 120;
    base.eventScheduler.towerFloor = 35;
    const legacySave = base.exportSave();
    delete legacySave.achievements;

    let unlockedEvents = 0;
    const loaded = new BattleEngine(legacySave);
    loaded.events.on('achievementUnlocked', () => {
      unlockedEvents += 1;
    });

    // 老存档静默追溯应已点亮多条成就，且不发刷屏事件
    expect(unlockedEvents).toBe(0);
    const summaryBefore = loaded.getSnapshot().achievementSummary;
    expect(summaryBefore.totalClaimable).toBeGreaterThan(0);

    // 2. 校验铁律 2：领取成就与佩戴称号绝不改变 6 大伤害乘区
    const multBefore = loaded.getMultiplierBreakdown();
    const gemsBefore = loaded.gems;
    const claimRes = loaded.claimAllAchievements();
    expect(claimRes.ok).toBe(true);
    expect(claimRes.count).toBeGreaterThan(0);
    expect(loaded.gems).toBeGreaterThan(gemsBefore);

    // 若已解锁 2 阶称号则佩戴
    const firstUnlockedTitle = loaded.getAchievementViews().titles.find((t) => t.unlocked);
    expect(firstUnlockedTitle).toBeDefined();
    expect(loaded.equipTitle(firstUnlockedTitle!.id).ok).toBe(true);

    const multAfter = loaded.getMultiplierBreakdown();
    expect(multAfter.m1_baseAtk.format()).toBe(multBefore.m1_baseAtk.format());
    expect(multAfter.m2_equipAndCatalog).toBeCloseTo(multBefore.m2_equipAndCatalog, 8);
    expect(multAfter.m3_slimeLegion).toBeCloseTo(multBefore.m3_slimeLegion, 8);
    expect(multAfter.m4_endgameBuild).toBeCloseTo(multBefore.m4_endgameBuild, 8);
    expect(multAfter.m5_bossMult).toBeCloseTo(multBefore.m5_bossMult, 8);
    expect(multAfter.m6_tempBuff).toBeCloseTo(multBefore.m6_tempBuff, 8);

    // 3. 实时触发高光/隐藏事件应广播 achievementUnlocked
    loaded.achievements.increment('clutchBossKills', 1);
    const newly = loaded.syncAchievements(false);
    expect(newly.some((n) => n.id === 'secret_clutch_boss')).toBe(true);
    expect(unlockedEvents).toBe(1);

    // 4. 存档导出再导入无损恢复
    const exported = loaded.exportSave();
    const restored = new BattleEngine(exported);
    expect(restored.achievements.getPoints()).toBe(loaded.achievements.getPoints());
    expect(restored.achievements.equippedTitleId).toBe(firstUnlockedTitle!.id);
    expect(restored.achievements.unlockedSingles.has('secret_clutch_boss')).toBe(true);
  });
});
