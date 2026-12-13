export type DungeonId =
  | 'boss_rush'
  | 'gold_rush'
  | 'village_raid'
  | 'dwarven_king'
  | 'rune_secret'
  | 'pet_paradise';

export interface DungeonDef {
  id: DungeonId;
  name: string;
  subtitle: string;
  icon: string;
  accentColor: string;
  timeLimitSec: number;
  dailyKeys: number;
  rewardLabel: string;
}

export const DUNGEON_CATALOG: DungeonDef[] = [
  {
    id: 'boss_rush',
    name: '首领讨伐',
    subtitle: '限时连斩 3 只强力 Boss，赢取海量钻石',
    icon: '💀',
    accentColor: '#ef4444',
    timeLimitSec: 25,
    dailyKeys: 3,
    rewardLabel: '大量钻石',
  },
  {
    id: 'gold_rush',
    name: '金币矿洞',
    subtitle: '狂扫黄金哥布林矿工，瞬间暴富升级',
    icon: '💰',
    accentColor: '#f59e0b',
    timeLimitSec: 20,
    dailyKeys: 3,
    rewardLabel: '海量金币',
  },
  {
    id: 'village_raid',
    name: '村庄突袭',
    subtitle: '击溃人类卫队，掠夺史莱姆经验水晶与叉子',
    icon: '🏰',
    accentColor: '#10b981',
    timeLimitSec: 20,
    dailyKeys: 3,
    rewardLabel: '水晶 & 叉子',
  },
  {
    id: 'dwarven_king',
    name: '矮人王挑战',
    subtitle: '全力轰击矮人王，按输出直接领取免费多连抽',
    icon: '⛏️',
    accentColor: '#8b5cf6',
    timeLimitSec: 20,
    dailyKeys: 3,
    rewardLabel: '免费装备/技能抽卡',
  },
  {
    id: 'rune_secret',
    name: '符文秘境',
    subtitle: '守卫秘境波次，海量产出装备重铸石与特性洗练点',
    icon: '🔮',
    accentColor: '#ec4899',
    timeLimitSec: 20,
    dailyKeys: 3,
    rewardLabel: '重铸石 & 洗练点',
  },
  {
    id: 'pet_paradise',
    name: '萌宠乐园',
    subtitle: '追击淘气萌宠 Boss，赢取同伴召唤券与进化水晶',
    icon: '🐾',
    accentColor: '#06b6d4',
    timeLimitSec: 20,
    dailyKeys: 3,
    rewardLabel: '同伴券 & 进化水晶',
  },
];

export type BlessingId = 'atk' | 'gold' | 'aspd';

export interface BlessingDef {
  id: BlessingId;
  name: string;
  icon: string;
  accentColor: string;
  baseBonus: number;
  perLevelBonus: number;
  durationSec: number;
}

export const BLESSING_CATALOG: BlessingDef[] = [
  {
    id: 'atk',
    name: '狂怒祝福',
    icon: '⚔️',
    accentColor: '#f97316',
    baseBonus: 0.35, // +35% 攻击
    perLevelBonus: 0.08,
    durationSec: 600,
  },
  {
    id: 'gold',
    name: '财富祝福',
    icon: '🪙',
    accentColor: '#eab308',
    baseBonus: 0.35, // +35% 金币
    perLevelBonus: 0.08,
    durationSec: 600,
  },
  {
    id: 'aspd',
    name: '疾风祝福',
    icon: '⚡',
    accentColor: '#38bdf8',
    baseBonus: 0.15, // +15% 攻速
    perLevelBonus: 0.03,
    durationSec: 600,
  },
];
