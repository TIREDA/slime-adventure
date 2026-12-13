import { describe, expect, it } from 'vitest';
import {
  ARMOR_CATALOG,
  COMPANION_CATALOG,
  SKILL_CATALOG,
  WEAPON_CATALOG,
  getCompanionEvolutionStage,
} from '../../data/catalog';
import { BattleEngine } from '../BattleEngine';
import { BigNumber } from '../BigNumber';

describe('P3 184 件完整图鉴、元素 Combo 与同伴进化/合体奥义', () => {
  it('184 件图鉴覆盖 8 套武器弹道模板', () => {
    expect(WEAPON_CATALOG.length + ARMOR_CATALOG.length + SKILL_CATALOG.length + COMPANION_CATALOG.length).toBe(184);
    const templates = new Set(WEAPON_CATALOG.map((w) => w.projectileTemplate));
    expect(templates.size).toBe(8);
  });

  it('同伴 3 阶进化（Lv.1 / Lv.30 / Lv.80）提升伤害倍率', () => {
    expect(getCompanionEvolutionStage(1)).toEqual({ stage: 1, label: '一阶·幼年', damageMult: 1.0 });
    expect(getCompanionEvolutionStage(30)).toEqual({ stage: 2, label: '二阶·觉醒', damageMult: 1.2 });
    expect(getCompanionEvolutionStage(80)).toEqual({ stage: 3, label: '三阶·究极', damageMult: 1.45 });
  });

  it('4 大跨元素化学反应（超导碎裂 / 极温融化 / 剧毒引爆 / 无限弹幕）正常触发', () => {
    const game = new BattleEngine();
    game.autoSkill = false;
    for (const sid of ['barrage', 'rage', 'frost', 'lightning', 'meteor', 'poison']) {
      game.collection.grantItem(sid, 1);
    }
    game.collection.equippedSkills = ['barrage', 'rage', 'frost', 'lightning', 'meteor', 'poison'];
    (game as unknown as { syncEquippedLoadout: () => void }).syncEquippedLoadout();

    for (let i = 0; i < 100 && game.phase === 'MARCHING'; i++) game.tick(0.1);
    const enemy = game.monsters[0];
    enemy.x = 240;
    enemy.hp = BigNumber.from(1e9);
    enemy.maxHp = BigNumber.from(1e9);
    game.monsters = [enemy];

    const labels: string[] = [];
    game.events.on('relicProc', (e) => labels.push(e.label));

    // 1. 狂暴 + 物理连击 = 无限弹幕
    for (const s of game.activeSkills) s.remaining = 0;
    game.castSkill('rage');
    game.castSkill('barrage');
    expect(labels).toContain('🌀 无限弹幕 x2!');

    // 2. 冰 + 雷 = 超导碎裂
    game.castSkill('frost');
    game.castSkill('lightning');
    expect(labels).toContain('⚡ 超导碎裂!');

    // 3. 火 + 冰 = 极温融化 & 毒 + 火 = 剧毒引爆
    game.castSkill('poison');
    game.castSkill('meteor');
    expect(labels.some((l) => l.includes('极温融化'))).toBe(true);
    expect(labels.some((l) => l.includes('剧毒引爆'))).toBe(true);
  });

  it('同族 3 只同伴每 15 秒触发种族合体奥义（百鸟朝凤 / 三龙吐息 / 时空静滞）', () => {
    const game = new BattleEngine();
    game.autoSkill = false;
    for (const cid of ['chicken', 'sparrow', 'falcon']) {
      game.collection.grantItem(cid, 1);
    }
    game.collection.equippedCompanions = ['chicken', 'sparrow', 'falcon'];
    (game as unknown as { syncEquippedLoadout: () => void }).syncEquippedLoadout();

    for (let i = 0; i < 100 && game.phase === 'MARCHING'; i++) game.tick(0.1);
    const enemy = game.monsters[0];
    enemy.x = 240;
    enemy.hp = BigNumber.from(1e9);
    game.monsters = [enemy];

    const labels: string[] = [];
    game.events.on('relicProc', (e) => labels.push(e.label));

    for (let i = 0; i < 155; i++) game.tick(0.1);
    expect(labels).toContain('🔥 百鸟朝凤!');
  });
});
