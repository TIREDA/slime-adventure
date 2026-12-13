export type SlimeId = 'emerald' | 'flame' | 'frost' | 'thunder' | 'shadow';

export interface SlimeDef {
  id: SlimeId;
  name: string;
  title: string;
  rarityName: string;
  rarityColor: string;
  tintHex: number; // 舞台渲染色调
  auraColor: number;
  icon: string;
  unlockGems: number; // 0 表示初始解锁
  skillName: string;
  skillDesc: string;
  skillCooldown: number;
  skillMultiplier: number;
  baseOwnedAtkBonus: number; // 持有攻击力加成
  perLevelOwnedAtk: number; // 每级增加持有攻击力加成
  baseOwnedHpBonus: number;
}

export const SLIME_CATALOG: SlimeDef[] = [
  {
    id: 'emerald',
    name: '翡翠史莱姆',
    title: '森林新手',
    rarityName: '稀有',
    rarityColor: '#22c55e',
    tintHex: 0xffffff,
    auraColor: 0x4ade80,
    icon: '🟢',
    unlockGems: 0,
    skillName: '果冻连弹',
    skillDesc: '每 5 秒连发 4 枚高伤追踪果冻弹',
    skillCooldown: 5.0,
    skillMultiplier: 2.2,
    baseOwnedAtkBonus: 0.15,
    perLevelOwnedAtk: 0.04,
    baseOwnedHpBonus: 0.15,
  },
  {
    id: 'flame',
    name: '烈焰史莱姆',
    title: '熔岩之子',
    rarityName: '史诗',
    rarityColor: '#f97316',
    tintHex: 0xff8a65,
    auraColor: 0xf97316,
    icon: '🔥',
    unlockGems: 800,
    skillName: '熔岩爆裂',
    skillDesc: '每 5.5 秒引爆全屏烈焰冲击波',
    skillCooldown: 5.5,
    skillMultiplier: 3.4,
    baseOwnedAtkBonus: 0.45,
    perLevelOwnedAtk: 0.08,
    baseOwnedHpBonus: 0.3,
  },
  {
    id: 'frost',
    name: '寒冰史莱姆',
    title: '极寒守护',
    rarityName: '史诗',
    rarityColor: '#38bdf8',
    tintHex: 0x80d8ff,
    auraColor: 0x38bdf8,
    icon: '❄️',
    unlockGems: 1200,
    skillName: '极寒风暴',
    skillDesc: '每 6 秒召唤冰暴重创并冻结全场',
    skillCooldown: 6.0,
    skillMultiplier: 3.8,
    baseOwnedAtkBonus: 0.65,
    perLevelOwnedAtk: 0.11,
    baseOwnedHpBonus: 0.6,
  },
  {
    id: 'thunder',
    name: '雷霆史莱姆',
    title: '天穹怒雷',
    rarityName: '传说',
    rarityColor: '#eab308',
    tintHex: 0xffe57f,
    auraColor: 0xfacc15,
    icon: '⚡',
    unlockGems: 1800,
    skillName: '天雷裁决',
    skillDesc: '每 5 秒降下连锁天雷造成必暴伤害',
    skillCooldown: 5.0,
    skillMultiplier: 4.8,
    baseOwnedAtkBonus: 1.2,
    perLevelOwnedAtk: 0.18,
    baseOwnedHpBonus: 0.9,
  },
  {
    id: 'shadow',
    name: '暗影王者',
    title: '深渊主宰',
    rarityName: '神话',
    rarityColor: '#a855f7',
    tintHex: 0xd1a3ff,
    auraColor: 0xc084fc,
    icon: '👑',
    unlockGems: 2800,
    skillName: '暗影湮灭',
    skillDesc: '每 5.5 秒释放毁灭级全屏暗影冲击',
    skillCooldown: 5.5,
    skillMultiplier: 6.8,
    baseOwnedAtkBonus: 2.5,
    perLevelOwnedAtk: 0.32,
    baseOwnedHpBonus: 1.6,
  },
];

export function getSlimeUpgradeCrystalCost(level: number): number {
  return Math.floor(15 * Math.pow(1.22, level - 1));
}
