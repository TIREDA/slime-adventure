import { BigNumber } from '../core/BigNumber';

export interface StageTheme {
  id: string;
  name: string;
  skyTop: number;
  skyBottom: number;
  farHill: number;
  midHill: number;
  groundTop: number;
  groundMain: number;
  accentParticle: number;
  monsterColors: number[];
  bossColor: number;
  bossName: string;
}

export const STAGE_THEMES: StageTheme[] = [
  {
    id: 'emerald-forest',
    name: '翠绿森林',
    skyTop: 0x38bdf8,
    skyBottom: 0xbaf0ff,
    farHill: 0x5ec299,
    midHill: 0x3ba66b,
    groundTop: 0x65d455,
    groundMain: 0x6b4b3e,
    accentParticle: 0xd9f99d,
    monsterColors: [0xf87171, 0xfb923c, 0xa78bfa],
    bossColor: 0xdc2626,
    bossName: '狂暴哥布林王',
  },
  {
    id: 'magma-cavern',
    name: '炽热熔岩',
    skyTop: 0x451a03,
    skyBottom: 0xb45309,
    farHill: 0x7c2d12,
    midHill: 0x571c0c,
    groundTop: 0xf97316,
    groundMain: 0x291815,
    accentParticle: 0xfde047,
    monsterColors: [0xf97316, 0xef4444, 0xeab308],
    bossColor: 0x991b1b,
    bossName: '熔火魔像',
  },
  {
    id: 'shadow-ruins',
    name: '幽暗古堡',
    skyTop: 0x1e1b4b,
    skyBottom: 0x4c1d95,
    farHill: 0x312e81,
    midHill: 0x241f54,
    groundTop: 0x8b5cf6,
    groundMain: 0x1f1b2e,
    accentParticle: 0xc4b5fd,
    monsterColors: [0xc084fc, 0x818cf8, 0x34d399],
    bossColor: 0x7e22ce,
    bossName: '暗影死灵骑士',
  },
  {
    id: 'frost-peak',
    name: '凛冬雪原',
    skyTop: 0x0ea5e9,
    skyBottom: 0xe0f2fe,
    farHill: 0x93c5fd,
    midHill: 0x60a5fa,
    groundTop: 0xf0f9ff,
    groundMain: 0x475569,
    accentParticle: 0xffffff,
    monsterColors: [0x38bdf8, 0x60a5fa, 0x818cf8],
    bossColor: 0x1d4ed8,
    bossName: '极寒冰霜巨兽',
  },
];

export const WAVES_PER_STAGE = 5;
export const BOSS_TIME_LIMIT_SEC = 20;

export function getStageMeta(stageIndex: number) {
  const chapter = Math.floor((stageIndex - 1) / 10) + 1;
  const subStage = ((stageIndex - 1) % 10) + 1;
  const theme = STAGE_THEMES[(chapter - 1) % STAGE_THEMES.length];
  return {
    stageIndex,
    chapter,
    subStage,
    label: `${chapter}-${subStage}`,
    theme,
  };
}

export function getMonsterStats(stageIndex: number, isBoss: boolean) {
  const s = Math.max(0, stageIndex - 1);
  const baseHp = BigNumber.from(45).mul(BigNumber.pow(1.34, s));
  const baseAtk = BigNumber.from(8).mul(BigNumber.pow(1.3, s));
  const baseGold = BigNumber.from(7).mul(BigNumber.pow(1.21, s));

  return {
    maxHp: (isBoss ? baseHp.mul(18) : baseHp).floor().max(1),
    atk: (isBoss ? baseAtk.mul(3.2) : baseAtk).floor().max(1),
    goldDrop: (isBoss ? baseGold.mul(6) : baseGold).floor().max(1),
    gemDrop: isBoss ? 40 + Math.floor(stageIndex / 2) * 5 : 0,
  };
}
