import { describe, expect, it } from 'vitest';
import { DUNGEON_CATALOG } from '../../data/dungeons';
import { BattleEngine } from '../BattleEngine';
import { getTowerBossRule } from '../EventScheduler';

describe('P3 6副本、千层魔塔与周期活动调度', () => {
  it('日常副本扩充至 6 个，符文秘境与萌宠乐园产出对应养成资源', () => {
    expect(DUNGEON_CATALOG).toHaveLength(6);
    const game = new BattleEngine();
    game.meta.dungeons.rune_secret.level = 2;
    game.meta.dungeons.pet_paradise.level = 2;

    const stonesBefore = game.collection.reforgeStones;
    const traitsBefore = game.endgame.traitPoints;
    const ticketsBefore = game.summon.tickets.companion;

    expect(game.sweepDungeon('rune_secret').ok).toBe(true);
    expect(game.collection.reforgeStones).toBeGreaterThan(stonesBefore);
    expect(game.endgame.traitPoints).toBeGreaterThan(traitsBefore);

    expect(game.sweepDungeon('pet_paradise').ok).toBe(true);
    expect(game.summon.tickets.companion).toBeGreaterThan(ticketsBefore);
  });

  it('千层魔塔每 5 层存在机制 Boss，攻克并集齐 10 神话碎片自动解锁创世星灵', () => {
    expect(getTowerBossRule(5).isMechanicBoss).toBe(true);
    expect(getTowerBossRule(6).isMechanicBoss).toBe(false);

    const game = new BattleEngine();
    game.maxStageReached = 100;
    game.eventScheduler.towerFloor = 100;
    expect(game.challengeTowerFloor().ok).toBe(true);
    expect(game.eventScheduler.towerFloor).toBe(101);
    expect(game.eventScheduler.mythicShards).toBe(5);

    game.eventScheduler.towerFloor = 200;
    expect(game.challengeTowerFloor().ok).toBe(true);
    expect(game.eventScheduler.mythicShards).toBe(10);
    expect(game.meta.slimes.genesis.unlocked).toBe(true);
  });

  it('星界大富翁掷骰、活动商店兑换限定史莱姆与开发者切天/切周闭环', () => {
    const game = new BattleEngine();
    game.eventScheduler.diceCount = 3;
    const rollRes = game.rollMonopolyDice(4);
    expect(rollRes.ok).toBe(true);
    expect(game.eventScheduler.monopolyPos).toBe(4);
    expect(game.eventScheduler.eventTokens).toBeGreaterThan(0);

    // 兑换活动限定史莱姆樱花剑豪
    game.eventScheduler.eventTokens = 300;
    expect(game.buyEventShopItem('ev_sakura').ok).toBe(true);
    expect(game.meta.slimes.sakura.unlocked).toBe(true);

    // 跨天刷新钥匙与骰子，切周轮换周活动
    const dayMsg = game.debugSimulateNextDay();
    expect(dayMsg).toContain('模拟跨天');
    const prevWeekType = game.eventScheduler.getActiveWeeklyEvent().type;
    game.debugSwitchNextWeek();
    expect(game.eventScheduler.getActiveWeeklyEvent().type).not.toBe(prevWeekType);

    // 存档与读档持久化
    const saved = game.exportSave();
    const restored = new BattleEngine(saved);
    expect(restored.eventScheduler.monopolyPos).toBe(4);
    expect(restored.meta.slimes.sakura.unlocked).toBe(true);
  });
});
