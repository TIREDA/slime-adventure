import { describe, expect, it, vi } from 'vitest';
import { BattleEngine } from '../BattleEngine';
import { BigNumber } from '../BigNumber';
import { RELIC_CATALOG, RELIC_SLOTS, getRelicEvolutionMeta } from '../EndgameSystem';

describe('P3 21 件遗物与红阶进化', () => {
  it('7 个槽位每槽 3 件共 21 件遗物，ID 唯一', () => {
    expect(RELIC_CATALOG).toHaveLength(21);
    expect(new Set(RELIC_CATALOG.map((r) => r.id)).size).toBe(21);
    for (const slot of RELIC_SLOTS) {
      const list = RELIC_CATALOG.filter((r) => r.slot === slot.id);
      expect(list).toHaveLength(3);
      expect(list.map((r) => r.grade)).toEqual(['rare', 'epic', 'legendary']);
    }
  });

  it('遗物在 Lv.20 / Lv.50 / Lv.100 依次进化至神话红并提升持有倍率', () => {
    const rare = RELIC_CATALOG.find((r) => r.id === 'rel_coin_atk')!;
    expect(getRelicEvolutionMeta(rare, 1).grade).toBe('rare');
    expect(getRelicEvolutionMeta(rare, 20).grade).toBe('epic');
    expect(getRelicEvolutionMeta(rare, 50).grade).toBe('legendary');
    const mythicEvo = getRelicEvolutionMeta(rare, 100);
    expect(mythicEvo.grade).toBe('mythic');
    expect(mythicEvo.ownedMult).toBe(2.2);
  });

  it('项链反击、魔典元素共鸣、雕像大招流与圣杯屠王斩杀在战斗中正常触发', ({ onTestFinished }) => {
    const rng = vi.spyOn(Math, 'random').mockReturnValue(0.1);
    onTestFinished(() => rng.mockRestore());

    const game = new BattleEngine();
    game.autoSkill = false;
    for (const id of ['rel_neck_blood', 'rel_book_element', 'rel_stat_slime', 'rel_chal_judge']) {
      game.endgame.relicLevels[id] = 10;
      game.endgame.equipRelic(id);
    }

    const procs: string[] = [];
    game.events.on('relicProc', (e) => procs.push(e.kind));

    // 推进到战斗阶段
    for (let i = 0; i < 100 && game.phase === 'MARCHING'; i++) game.tick(0.1);
    const boss = game.monsters[0];
    boss.isBoss = true;
    boss.x = 240;
    boss.maxHp = BigNumber.from(10000);
    boss.hp = BigNumber.from(2000); // 低于 25%，可触发圣杯斩杀
    boss.slowTimer = 3;
    boss.poison = { remaining: 2, timer: 1, damage: BigNumber.from(10) };
    boss.attackCooldown = 0.05;
    game.monsters = [boss];

    // 触发普攻/魔典共鸣/圣杯斩杀/雕像双倍大招/项链反击
    for (let i = 0; i < 40; i++) game.tick(0.1);

    expect(procs).toContain('element_resonance');
    expect(procs).toContain('boss_execute');
    expect(procs).toContain('legion_ult');
    expect(procs).toContain('counter_wave');
  });
});
