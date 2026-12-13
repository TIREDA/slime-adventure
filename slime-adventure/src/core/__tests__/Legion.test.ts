import { describe, expect, it, vi } from 'vitest';
import { SLIME_CATALOG, getSlimeUpgradeCrystalCost } from '../../data/slimes';
import { BattleEngine } from '../BattleEngine';
import { BigNumber } from '../BigNumber';

function at(stage: number) {
  const save = new BattleEngine().exportSave();
  save.maxStageReached = stage;
  return new BattleEngine(save);
}

describe('P3 军团', () => {
  it('24 个独立 ID，非钻石成员不能直接购买', () => {
    const game = at(5);
    expect(new Set(SLIME_CATALOG.map(d => d.id)).size).toBe(24);
    game.gems = 400;
    expect(game.unlockOrEquipSlime('venom').ok).toBe(false);
    expect(game.unlockOrEquipSlime('genesis').ok).toBe(false);
    expect(game.unlockOrEquipSlime('sprout').ok).toBe(true);
    expect(game.gems).toBe(0);
    expect(at(6).meta.slimes.venom.unlocked).toBe(true);
  });

  it('旧存档按进度补发，过滤未开放的助战位', () => {
    const save = at(1).exportSave();
    save.maxStageReached = 51;
    save.endgame.mineDepth = 40;
    save.shop!.passPremiumClaimed = [40];
    delete save.meta.assists;
    const game = new BattleEngine(save);
    for (const id of ['miner','alchemist','dragonkin','mech','stone'] as const) {
      expect(game.meta.slimes[id].unlocked).toBe(true);
    }
    expect(game.meta.slimes.aurora.unlocked).toBe(false);
    save.maxStageReached = 10;
    save.meta.assists = ['venom', 'venom'];
    expect(new BattleEngine(save).meta.assists).toEqual([null, null]);
  });

  it('副本碎片读档后可继续收集，集齐后不再发放', () => {
    let game = at(11);
    game.meta.dungeons.boss_rush = { level: 2, keys: 6 };
    for (let i = 0; i < 4; i++) game.sweepDungeon('boss_rush');
    game = new BattleEngine(game.exportSave());
    expect(game.meta.slimes.bat.unlocked).toBe(false);
    game.sweepDungeon('boss_rush');
    expect(game.meta.slimes.bat.unlocked).toBe(true);
    game.sweepDungeon('boss_rush');
    expect(game.meta.fragments.bat).toBe(5);
    expect(game.lastDungeonResult?.fragmentReward).toBeUndefined();
  });

  it('双槽按通关开启，换主战互换位置，存档独立', () => {
    expect(at(10).setAssist(0, 'venom')).toBe(false);
    expect(at(11).setAssist(0, 'venom')).toBe(true);
    expect(at(30).setAssist(1, 'stone')).toBe(false);
    const game = at(31);
    expect(game.setAssist(0, 'emerald')).toBe(false);
    expect(game.setAssist(0, 'genesis')).toBe(false);
    expect(game.setAssist(0, 'venom')).toBe(true);
    expect(game.setAssist(1, 'venom')).toBe(false);
    expect(game.setAssist(1, 'stone')).toBe(true);
    game.unlockOrEquipSlime('stone');
    const save = game.exportSave();
    game.setAssist(0, null);
    expect(new BattleEngine(save).meta.assists).toEqual(['venom', 'emerald']);
  });

  it('助战满 12 秒按 70% 伤害独立施放', ({ onTestFinished }) => {
    const rng = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    onTestFinished(() => { rng.mockRestore(); });
    const game = at(31);
    game.gems = 1800;
    game.unlockOrEquipSlime('thunder');
    game.unlockOrEquipSlime('emerald');
    game.autoSkill = false;
    for (let i = 0; i < 100 && game.phase === 'MARCHING'; i++) game.tick(0.1);
    const enemy = game.monsters[0];
    enemy.x = 250;
    enemy.hp = BigNumber.from(1e10);
    enemy.attackCooldown = 100;
    game.monsters = [enemy];
    game.setAssist(0, 'thunder');
    let assisting = false;
    const hits: number[] = [];
    game.events.on('slimeUltimate', e => { assisting = e.assistSlot === 0; });
    game.events.on('damageDealt', e => {
      if (assisting && e.source === 'slime_ult') hits.push(e.damage.toNumber());
    });
    for (let i = 0; i < 119; i++) game.tick(0.1);
    expect(hits).toHaveLength(0);
    game.tick(0.1);
    const stats = game.getSnapshot().stats;
    expect(hits).toEqual([stats.atk.mul(4.8 * 0.7 * stats.critDmg).floor().toNumber()]);
  });

  it('水晶升级自动突破，100 级后停止追加突破奖励', () => {
    const game = at(1);
    for (const level of [19,39,59,79,99,119]) {
      game.meta.slimes.emerald.level = level;
      const before = game.meta.getSlimeBonuses().atkMult;
      game.meta.crystals = getSlimeUpgradeCrystalCost(level);
      expect(game.upgradeSlime('emerald')).toBe(true);
      expect(game.meta.crystals).toBe(0);
      expect(game.meta.getSlimeBonuses().atkMult - before).toBeCloseTo(level < 100 ? 0.14 : 0.04);
    }
  });
});
