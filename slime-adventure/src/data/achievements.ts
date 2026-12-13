import { BigNumber } from '../core/BigNumber';

export type AchievementCategory =
  | 'journey'
  | 'collection'
  | 'summon'
  | 'endgame'
  | 'limit'
  | 'highlight';

export type AchievementMetricKey =
  // 状态推导型
  | 'maxStage'
  | 'totalBaseStatLevel'
  | 'totalAdvStatLevel'
  | 'catalogUnlocked'
  | 'slimeUnlocked'
  | 'slimeTotalLevel'
  | 'slimeBreakthroughs'
  | 'maxItemLevel'
  | 'maxPoolLevel'
  | 'relicUnlocked'
  | 'relicMythicCount'
  | 'mineDepth'
  | 'towerFloor'
  | 'researchTotalLevel'
  | 'villageTotalLevel'
  | 'sssTraitCount'
  | 'maxTraitSynergy'
  | 'activeAssistCount'
  | 'fullLoadout'
  // 累计计数型
  | 'kills'
  | 'bossKills'
  | 'gachaPulls'
  | 'enhanceActions'
  | 'reforgeCount'
  | 'ancientCount'
  | 'traitRerolls'
  | 'dungeonClears'
  | 'doubleGoldPulls'
  | 'fakeoutCount'
  | 'synergyProcs'
  | 'clutchBossKills'
  | 'eventActions'
  | 'slimeUltCasts'
  // 大数纪录型（以 BigNumber 比较）
  | 'maxSingleHit'
  | 'maxCombatPower';

export interface AchievementReward {
  gems?: number;
  crystals?: number;
  forks?: number;
  traitPoints?: number;
  reforgeStones?: number;
  equipTickets?: number;
  skillTickets?: number;
  companionTickets?: number;
}

export interface AchievementTierDef {
  /** 数值型目标（大数型指标使用 targetBn） */
  target?: number;
  /** 大数型目标（如 [1, 6] 表示 1e6 = 1M） */
  targetBn?: [number, number];
  /** 展示用目标文本（可选，缺省按 target 自动格式化） */
  targetLabel?: string;
  points: number;
  reward: AchievementReward;
}

export interface AchievementChainDef {
  id: string;
  category: Exclude<AchievementCategory, 'highlight'>;
  name: string;
  descTemplate: (targetLabel: string) => string;
  metric: AchievementMetricKey;
  isBigNumber?: boolean;
  tiers: AchievementTierDef[];
}

export interface SingleAchievementDef {
  id: string;
  name: string;
  desc: string;
  /** 隐藏彩蛋在未解锁前仅显示 ??? 与 clue */
  hidden?: boolean;
  clue?: string;
  metric: AchievementMetricKey;
  target?: number;
  targetBn?: [number, number];
  isBigNumber?: boolean;
  points: number;
  reward: AchievementReward;
}

export type TitleRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface HonorRankDef {
  rank: number;
  name: string;
  requiredPoints: number;
  rarity: TitleRarity;
  accentColor: string;
  reward: AchievementReward;
}

export interface TitleDef {
  id: string;
  name: string;
  rarity: TitleRarity;
  color: string;
  unlockDesc: string;
  /** 由荣誉段位解锁 */
  requireRank?: number;
  /** 由单次高光/隐藏成就解锁 */
  requireSingleId?: string;
  /** 由多阶长线成就达到指定阶数（1-based）解锁 */
  requireChain?: { id: string; tier: number };
}

export const ACHIEVEMENT_CATEGORIES: Array<{ id: AchievementCategory; label: string }> = [
  { id: 'journey', label: '征途' },
  { id: 'collection', label: '军团图鉴' },
  { id: 'summon', label: '召唤锻造' },
  { id: 'endgame', label: '终局深渊' },
  { id: 'limit', label: '大数极限' },
  { id: 'highlight', label: '高光彩蛋' },
];

export function formatStageNumber(stageIndex: number): string {
  const safe = Math.max(1, Math.floor(stageIndex));
  const chapter = Math.floor((safe - 1) / 10) + 1;
  const sub = ((safe - 1) % 10) + 1;
  return `${chapter}-${sub}`;
}

export function formatAchievementNumber(value: number): string {
  if (value >= 1_000_000) return `${+(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${+(value / 1_000).toFixed(1)}K`;
  return String(Math.floor(value));
}

export function formatTierTarget(tier: AchievementTierDef, metric: AchievementMetricKey): string {
  if (tier.targetLabel) return tier.targetLabel;
  if (tier.targetBn) return new BigNumber(tier.targetBn[0], tier.targetBn[1]).format();
  const val = tier.target ?? 0;
  if (metric === 'maxStage') return formatStageNumber(val);
  return formatAchievementNumber(val);
}

/**
 * 24 条多阶长线成就（共 130 个递进阶段，覆盖数周～数月长期养成）
 */
export const ACHIEVEMENT_CHAINS: AchievementChainDef[] = [
  // === 1. 主线征途（5 条） ===
  {
    id: 'chain_stage',
    category: 'journey',
    name: '无尽征途',
    descTemplate: (t) => `主线推进到达关卡 ${t}`,
    metric: 'maxStage',
    tiers: [
      { target: 10, targetLabel: '1-10', points: 15, reward: { gems: 250 } },
      { target: 20, targetLabel: '2-10', points: 25, reward: { gems: 400, crystals: 15 } },
      { target: 30, targetLabel: '3-10', points: 35, reward: { gems: 600, forks: 30 } },
      { target: 50, targetLabel: '5-10', points: 50, reward: { gems: 900, equipTickets: 2 } },
      { target: 100, targetLabel: '10-10', points: 70, reward: { gems: 1400, reforgeStones: 12 } },
      { target: 200, targetLabel: '20-10', points: 100, reward: { gems: 2200, traitPoints: 120 } },
      { target: 500, targetLabel: '50-10', points: 150, reward: { gems: 4000, equipTickets: 3, skillTickets: 3 } },
    ],
  },
  {
    id: 'chain_kills',
    category: 'journey',
    name: '怪物猎手',
    descTemplate: (t) => `累计击败 ${t} 只怪物`,
    metric: 'kills',
    tiers: [
      { target: 500, points: 10, reward: { gems: 200 } },
      { target: 5_000, points: 20, reward: { gems: 350 } },
      { target: 50_000, points: 35, reward: { gems: 600, crystals: 20 } },
      { target: 500_000, points: 55, reward: { gems: 1000, forks: 50 } },
      { target: 2_000_000, points: 80, reward: { gems: 1600, reforgeStones: 15 } },
      { target: 10_000_000, points: 120, reward: { gems: 2800, traitPoints: 150 } },
    ],
  },
  {
    id: 'chain_boss_kills',
    category: 'journey',
    name: '首领克星',
    descTemplate: (t) => `累计击败 ${t} 名关卡首领`,
    metric: 'bossKills',
    tiers: [
      { target: 1, points: 10, reward: { gems: 200 } },
      { target: 10, points: 20, reward: { gems: 350, crystals: 10 } },
      { target: 50, points: 35, reward: { gems: 650, forks: 35 } },
      { target: 200, points: 60, reward: { gems: 1200, skillTickets: 2 } },
      { target: 1_000, points: 100, reward: { gems: 2400, reforgeStones: 20 } },
    ],
  },
  {
    id: 'chain_base_stats',
    category: 'journey',
    name: '夯实根基',
    descTemplate: (t) => `基础 6 项能力总等级达到 ${t}`,
    metric: 'totalBaseStatLevel',
    tiers: [
      { target: 100, points: 10, reward: { gems: 200 } },
      { target: 500, points: 20, reward: { gems: 400 } },
      { target: 2_000, points: 35, reward: { gems: 700, crystals: 25 } },
      { target: 8_000, points: 55, reward: { gems: 1200, forks: 60 } },
      { target: 25_000, points: 85, reward: { gems: 2000, traitPoints: 120 } },
    ],
  },
  {
    id: 'chain_adv_stats',
    category: 'journey',
    name: '进阶机制学者',
    descTemplate: (t) => `进阶 6 项能力总等级达到 ${t}`,
    metric: 'totalAdvStatLevel',
    tiers: [
      { target: 20, points: 15, reward: { gems: 300 } },
      { target: 100, points: 25, reward: { gems: 500, reforgeStones: 6 } },
      { target: 400, points: 40, reward: { gems: 850, traitPoints: 60 } },
      { target: 1_500, points: 65, reward: { gems: 1500, forks: 80 } },
      { target: 5_000, points: 100, reward: { gems: 2600, equipTickets: 3 } },
    ],
  },

  // === 2. 图鉴军团（5 条） ===
  {
    id: 'chain_catalog',
    category: 'collection',
    name: '全图鉴收藏家',
    descTemplate: (t) => `累计解锁 ${t} 件装备、技能或同伴图鉴`,
    metric: 'catalogUnlocked',
    tiers: [
      { target: 15, points: 15, reward: { gems: 250 } },
      { target: 40, points: 25, reward: { gems: 450, equipTickets: 1 } },
      { target: 80, points: 40, reward: { gems: 750, skillTickets: 2 } },
      { target: 120, points: 60, reward: { gems: 1200, companionTickets: 2 } },
      { target: 160, points: 85, reward: { gems: 2000, reforgeStones: 20 } },
      { target: 184, points: 130, reward: { gems: 3500, equipTickets: 3, skillTickets: 3, companionTickets: 3 } },
    ],
  },
  {
    id: 'chain_slime_unlock',
    category: 'collection',
    name: '史莱姆招集令',
    descTemplate: (t) => `解锁 ${t} 只不同史莱姆`,
    metric: 'slimeUnlocked',
    tiers: [
      { target: 2, points: 15, reward: { gems: 250, crystals: 15 } },
      { target: 5, points: 25, reward: { gems: 500, crystals: 30 } },
      { target: 10, points: 45, reward: { gems: 900, crystals: 60 } },
      { target: 16, points: 75, reward: { gems: 1600, crystals: 100 } },
      { target: 24, points: 130, reward: { gems: 3200, crystals: 200 } },
    ],
  },
  {
    id: 'chain_slime_level',
    category: 'collection',
    name: '军团总动员',
    descTemplate: (t) => `史莱姆军团总等级达到 ${t}`,
    metric: 'slimeTotalLevel',
    tiers: [
      { target: 20, points: 15, reward: { gems: 250, crystals: 15 } },
      { target: 100, points: 25, reward: { gems: 450, crystals: 30 } },
      { target: 300, points: 40, reward: { gems: 800, crystals: 50 } },
      { target: 800, points: 65, reward: { gems: 1400, crystals: 90 } },
      { target: 2_000, points: 95, reward: { gems: 2200, crystals: 150 } },
      { target: 4_000, points: 140, reward: { gems: 3600, crystals: 260 } },
    ],
  },
  {
    id: 'chain_slime_breakthrough',
    category: 'collection',
    name: '极限突破',
    descTemplate: (t) => `史莱姆军团累计完成 ${t} 次 20 级突破`,
    metric: 'slimeBreakthroughs',
    tiers: [
      { target: 1, points: 15, reward: { gems: 300, crystals: 20 } },
      { target: 5, points: 30, reward: { gems: 600, crystals: 40 } },
      { target: 15, points: 50, reward: { gems: 1100, crystals: 80 } },
      { target: 40, points: 80, reward: { gems: 1900, crystals: 140 } },
      { target: 100, points: 120, reward: { gems: 3200, crystals: 240 } },
    ],
  },
  {
    id: 'chain_item_level',
    category: 'collection',
    name: '极品精研',
    descTemplate: (t) => `任意装备、技能或同伴达到 Lv.${t}`,
    metric: 'maxItemLevel',
    tiers: [
      { target: 5, points: 10, reward: { gems: 200 } },
      { target: 15, points: 20, reward: { gems: 400, equipTickets: 1 } },
      { target: 35, points: 35, reward: { gems: 750, skillTickets: 1 } },
      { target: 60, points: 55, reward: { gems: 1300, companionTickets: 2 } },
      { target: 100, points: 90, reward: { gems: 2400, reforgeStones: 25 } },
    ],
  },

  // === 3. 召唤锻造（5 条） ===
  {
    id: 'chain_summon',
    category: 'summon',
    name: '召唤狂热者',
    descTemplate: (t) => `三池累计召唤 ${t} 次`,
    metric: 'gachaPulls',
    tiers: [
      { target: 50, points: 10, reward: { gems: 250 } },
      { target: 300, points: 20, reward: { gems: 500, equipTickets: 1 } },
      { target: 1_500, points: 35, reward: { gems: 900, skillTickets: 2 } },
      { target: 6_000, points: 55, reward: { gems: 1500, companionTickets: 2 } },
      { target: 20_000, points: 85, reward: { gems: 2400, equipTickets: 3, skillTickets: 3 } },
      { target: 80_000, points: 130, reward: { gems: 4000, equipTickets: 4, skillTickets: 4, companionTickets: 4 } },
    ],
  },
  {
    id: 'chain_pool_level',
    category: 'summon',
    name: '卡池殿堂',
    descTemplate: (t) => `任意召唤卡池等级达到 Lv.${t}`,
    metric: 'maxPoolLevel',
    tiers: [
      { target: 3, points: 15, reward: { gems: 300 } },
      { target: 5, points: 30, reward: { gems: 600, equipTickets: 1 } },
      { target: 7, points: 50, reward: { gems: 1100, skillTickets: 2 } },
      { target: 9, points: 80, reward: { gems: 1800, companionTickets: 3 } },
      { target: 10, points: 120, reward: { gems: 3000, equipTickets: 3, skillTickets: 3, companionTickets: 3 } },
    ],
  },
  {
    id: 'chain_enhance',
    category: 'summon',
    name: '五合一工匠',
    descTemplate: (t) => `累计执行一键强化 ${t} 次`,
    metric: 'enhanceActions',
    tiers: [
      { target: 1, points: 10, reward: { gems: 200 } },
      { target: 15, points: 20, reward: { gems: 350 } },
      { target: 60, points: 35, reward: { gems: 650, reforgeStones: 8 } },
      { target: 200, points: 55, reward: { gems: 1100, reforgeStones: 16 } },
      { target: 800, points: 85, reward: { gems: 2000, reforgeStones: 30 } },
    ],
  },
  {
    id: 'chain_reforge',
    category: 'summon',
    name: '副词条锻造师',
    descTemplate: (t) => `累计进行装备副词条重铸 ${t} 次`,
    metric: 'reforgeCount',
    tiers: [
      { target: 1, points: 15, reward: { gems: 250, reforgeStones: 4 } },
      { target: 15, points: 25, reward: { gems: 450, reforgeStones: 8 } },
      { target: 60, points: 45, reward: { gems: 850, reforgeStones: 15 } },
      { target: 200, points: 70, reward: { gems: 1400, reforgeStones: 25 } },
      { target: 600, points: 105, reward: { gems: 2400, reforgeStones: 45 } },
    ],
  },
  {
    id: 'chain_ancient',
    category: 'summon',
    name: '太古收藏家',
    descTemplate: (t) => `累计获得 ${t} 件太古变异装备`,
    metric: 'ancientCount',
    tiers: [
      { target: 1, points: 20, reward: { gems: 400, reforgeStones: 6 } },
      { target: 3, points: 35, reward: { gems: 700, reforgeStones: 12 } },
      { target: 10, points: 55, reward: { gems: 1200, reforgeStones: 20 } },
      { target: 25, points: 85, reward: { gems: 2000, reforgeStones: 35 } },
      { target: 60, points: 125, reward: { gems: 3500, reforgeStones: 60 } },
    ],
  },

  // === 4. 终局深渊（5 条） ===
  {
    id: 'chain_dungeons',
    category: 'endgame',
    name: '副本老兵',
    descTemplate: (t) => `累计通关或扫荡日常副本 ${t} 次`,
    metric: 'dungeonClears',
    tiers: [
      { target: 1, points: 10, reward: { gems: 200 } },
      { target: 15, points: 20, reward: { gems: 400, forks: 25 } },
      { target: 60, points: 35, reward: { gems: 750, crystals: 40 } },
      { target: 200, points: 60, reward: { gems: 1300, reforgeStones: 15 } },
      { target: 800, points: 95, reward: { gems: 2400, traitPoints: 140 } },
    ],
  },
  {
    id: 'chain_tower',
    category: 'endgame',
    name: '无尽魔塔征服者',
    descTemplate: (t) => `无尽深渊魔塔推进至第 ${t} 层`,
    metric: 'towerFloor',
    tiers: [
      { target: 10, points: 15, reward: { gems: 300, forks: 20 } },
      { target: 30, points: 25, reward: { gems: 550, forks: 40 } },
      { target: 80, points: 45, reward: { gems: 950, reforgeStones: 12 } },
      { target: 200, points: 70, reward: { gems: 1600, traitPoints: 100 } },
      { target: 500, points: 105, reward: { gems: 2600, equipTickets: 3, skillTickets: 3 } },
      { target: 1_000, points: 160, reward: { gems: 5000, forks: 200, reforgeStones: 50 } },
    ],
  },
  {
    id: 'chain_mine',
    category: 'endgame',
    name: '地心掘金者',
    descTemplate: (t) => `地下矿洞挖掘深度达到 ${t} 层`,
    metric: 'mineDepth',
    tiers: [
      { target: 30, points: 15, reward: { gems: 250, forks: 20 } },
      { target: 100, points: 25, reward: { gems: 500, forks: 40 } },
      { target: 300, points: 40, reward: { gems: 850, forks: 70 } },
      { target: 800, points: 65, reward: { gems: 1400, reforgeStones: 18 } },
      { target: 2_000, points: 95, reward: { gems: 2200, traitPoints: 140 } },
      { target: 5_000, points: 140, reward: { gems: 3800, forks: 200 } },
    ],
  },
  {
    id: 'chain_relics',
    category: 'endgame',
    name: '圣物考古学家',
    descTemplate: (t) => `累计解锁 ${t} 件遗物`,
    metric: 'relicUnlocked',
    tiers: [
      { target: 3, points: 15, reward: { gems: 300, forks: 25 } },
      { target: 7, points: 30, reward: { gems: 600, forks: 50 } },
      { target: 14, points: 55, reward: { gems: 1100, forks: 90 } },
      { target: 21, points: 95, reward: { gems: 2200, forks: 180 } },
    ],
  },
  {
    id: 'chain_traits',
    category: 'endgame',
    name: '特性洗练大师',
    descTemplate: (t) => `累计进行特性洗练 ${t} 次`,
    metric: 'traitRerolls',
    tiers: [
      { target: 20, points: 15, reward: { gems: 250, traitPoints: 30 } },
      { target: 100, points: 25, reward: { gems: 500, traitPoints: 60 } },
      { target: 500, points: 45, reward: { gems: 900, traitPoints: 100 } },
      { target: 2_000, points: 70, reward: { gems: 1500, traitPoints: 160 } },
      { target: 10_000, points: 110, reward: { gems: 2800, traitPoints: 260 } },
    ],
  },

  // === 5. 大数极限（4 条） ===
  {
    id: 'chain_max_hit',
    category: 'limit',
    name: '毁天灭地',
    descTemplate: (t) => `历史单次最高伤害突破 ${t}`,
    metric: 'maxSingleHit',
    isBigNumber: true,
    tiers: [
      { targetBn: [1, 5], points: 15, reward: { gems: 250 } },
      { targetBn: [1, 7], points: 25, reward: { gems: 450 } },
      { targetBn: [1, 9], points: 40, reward: { gems: 750, crystals: 30 } },
      { targetBn: [1, 12], points: 60, reward: { gems: 1200, forks: 60 } },
      { targetBn: [1, 15], points: 85, reward: { gems: 1900, reforgeStones: 20 } },
      { targetBn: [1, 18], points: 115, reward: { gems: 2800, traitPoints: 160 } },
      { targetBn: [1, 21], points: 155, reward: { gems: 4500, equipTickets: 4, skillTickets: 4 } },
    ],
  },
  {
    id: 'chain_combat_power',
    category: 'limit',
    name: '战力巅峰',
    descTemplate: (t) => `历史最高综合战力突破 ${t}`,
    metric: 'maxCombatPower',
    isBigNumber: true,
    tiers: [
      { targetBn: [1, 4], points: 15, reward: { gems: 250 } },
      { targetBn: [1, 6], points: 25, reward: { gems: 450 } },
      { targetBn: [1, 8], points: 40, reward: { gems: 800, crystals: 35 } },
      { targetBn: [1, 10], points: 65, reward: { gems: 1350, forks: 70 } },
      { targetBn: [1, 12], points: 95, reward: { gems: 2200, reforgeStones: 24 } },
      { targetBn: [1, 15], points: 135, reward: { gems: 3600, traitPoints: 200 } },
    ],
  },
  {
    id: 'chain_research',
    category: 'limit',
    name: '蓝矿科研泰斗',
    descTemplate: (t) => `蓝矿石科研树总等级达到 ${t}`,
    metric: 'researchTotalLevel',
    tiers: [
      { target: 5, points: 15, reward: { gems: 250 } },
      { target: 20, points: 25, reward: { gems: 500, forks: 35 } },
      { target: 50, points: 45, reward: { gems: 900, reforgeStones: 12 } },
      { target: 100, points: 70, reward: { gems: 1500, traitPoints: 100 } },
      { target: 200, points: 105, reward: { gems: 2600, forks: 140 } },
    ],
  },
  {
    id: 'chain_village',
    category: 'limit',
    name: '繁荣村长',
    descTemplate: (t) => `战利品村落建筑总等级达到 ${t}`,
    metric: 'villageTotalLevel',
    tiers: [
      { target: 5, points: 15, reward: { gems: 250 } },
      { target: 20, points: 25, reward: { gems: 500, crystals: 25 } },
      { target: 50, points: 45, reward: { gems: 900, forks: 60 } },
      { target: 100, points: 70, reward: { gems: 1500, reforgeStones: 16 } },
      { target: 200, points: 105, reward: { gems: 2600, crystals: 160 } },
    ],
  },
];

/**
 * 12 条高光与隐藏彩蛋成就（6 条显性高光 + 6 条神秘隐藏彩蛋）
 */
export const SINGLE_ACHIEVEMENTS: SingleAchievementDef[] = [
  // === 显性高光（6 条） ===
  {
    id: 'hi_first_ancient',
    name: '天选太古',
    desc: '首次获得一件太古变异装备',
    metric: 'ancientCount',
    target: 1,
    points: 40,
    reward: { gems: 600, reforgeStones: 10 },
  },
  {
    id: 'hi_first_sss_trait',
    name: '极品三 S',
    desc: '洗练并持有首个 SSS 级特性',
    metric: 'sssTraitCount',
    target: 1,
    points: 50,
    reward: { gems: 800, traitPoints: 80 },
  },
  {
    id: 'hi_double_gold',
    name: '双金临门',
    desc: '单次 11 连召唤抽出 2 件及以上传说/神话/异界品质',
    metric: 'doubleGoldPulls',
    target: 1,
    points: 45,
    reward: { gems: 700, equipTickets: 1, skillTickets: 1 },
  },
  {
    id: 'hi_mythic_relic',
    name: '红阶觉醒',
    desc: '将任意遗物强化至 100 级进化为神话红阶',
    metric: 'relicMythicCount',
    target: 1,
    points: 60,
    reward: { gems: 1000, forks: 100 },
  },
  {
    id: 'hi_dual_assist',
    name: '双核助战',
    desc: '同时上阵 2 名史莱姆助战伙伴',
    metric: 'activeAssistCount',
    target: 2,
    points: 35,
    reward: { gems: 550, crystals: 40 },
  },
  {
    id: 'hi_full_loadout',
    name: '满编军团',
    desc: '同时装备满 6 个主动技能与 5 只萌宠同伴',
    metric: 'fullLoadout',
    target: 1,
    points: 35,
    reward: { gems: 550, companionTickets: 2 },
  },

  // === 神秘隐藏彩蛋（6 条） ===
  {
    id: 'secret_fakeout',
    name: '欧皇降世',
    desc: '在召唤殿堂触发一次高阶反转（Fake-out）出货奇迹',
    hidden: true,
    clue: '在召唤殿堂见证极小概率的金色反转奇迹',
    metric: 'fakeoutCount',
    target: 1,
    points: 60,
    reward: { gems: 900, equipTickets: 2 },
  },
  {
    id: 'secret_pure_synergy',
    name: '四色同心',
    desc: '在特性祭坛同时激活 4 槽及以上同色羁绊',
    hidden: true,
    clue: '特性祭坛中闪耀着极致纯粹的同色光芒',
    metric: 'maxTraitSynergy',
    target: 4,
    points: 65,
    reward: { gems: 1000, traitPoints: 120 },
  },
  {
    id: 'secret_synergy_symphony',
    name: '元素交响',
    desc: '在战斗中累计触发 100 次遗物/元素连携特效',
    hidden: true,
    clue: '让遗物与元素之力在战场连环引爆百次',
    metric: 'synergyProcs',
    target: 100,
    points: 55,
    reward: { gems: 850, skillTickets: 2 },
  },
  {
    id: 'secret_clutch_boss',
    name: '绝境挑灯',
    desc: '在关卡首领战倒计时 3 秒及以内完成压哨斩杀',
    hidden: true,
    clue: '首领战的最后三秒，永不放弃的绝境翻盘',
    metric: 'clutchBossKills',
    target: 1,
    points: 50,
    reward: { gems: 750, crystals: 35 },
  },
  {
    id: 'secret_event_tycoon',
    name: '星界大富翁',
    desc: '在周期主题活动中累计参与 20 次掷骰或主题探索',
    hidden: true,
    clue: '在周期节庆棋盘上留下二十次幸运足迹',
    metric: 'eventActions',
    target: 20,
    points: 55,
    reward: { gems: 900, forks: 60 },
  },
  {
    id: 'secret_slime_ult_master',
    name: '百战史莱姆',
    desc: '在战场累计释放 200 次史莱姆专属大招',
    hidden: true,
    clue: '让史莱姆军团的必杀技照亮两百次战场',
    metric: 'slimeUltCasts',
    target: 200,
    points: 50,
    reward: { gems: 800, crystals: 60 },
  },
];

/**
 * 10 阶长期荣誉段位（纯展示 + 一次性晋升大礼，绝不破坏数值曲线）
 */
export const HONOR_RANKS: HonorRankDef[] = [
  { rank: 1, name: '见习史莱姆', requiredPoints: 0, rarity: 'common', accentColor: '#4ade80', reward: {} },
  { rank: 2, name: '森林旅者', requiredPoints: 80, rarity: 'common', accentColor: '#cd7f32', reward: { gems: 400, equipTickets: 1 } },
  { rank: 3, name: '冒险新星', requiredPoints: 200, rarity: 'rare', accentColor: '#94a3b8', reward: { gems: 600, skillTickets: 1, crystals: 20 } },
  { rank: 4, name: '秘境猎手', requiredPoints: 400, rarity: 'rare', accentColor: '#38bdf8', reward: { gems: 900, companionTickets: 2, forks: 40 } },
  { rank: 5, name: '军团统帅', requiredPoints: 700, rarity: 'epic', accentColor: '#a855f7', reward: { gems: 1200, reforgeStones: 10, traitPoints: 60 } },
  { rank: 6, name: '圣物贤者', requiredPoints: 1100, rarity: 'legendary', accentColor: '#f59e0b', reward: { gems: 1600, equipTickets: 2, skillTickets: 2, companionTickets: 2, forks: 80 } },
  { rank: 7, name: '深渊征服者', requiredPoints: 1600, rarity: 'legendary', accentColor: '#f43f5e', reward: { gems: 2200, reforgeStones: 20, traitPoints: 120 } },
  { rank: 8, name: '星界领主', requiredPoints: 2200, rarity: 'mythic', accentColor: '#818cf8', reward: { gems: 3000, equipTickets: 3, skillTickets: 3, companionTickets: 3, crystals: 100 } },
  { rank: 9, name: '传世大贤者', requiredPoints: 2900, rarity: 'mythic', accentColor: '#fb923c', reward: { gems: 4000, reforgeStones: 35, traitPoints: 200 } },
  { rank: 10, name: '创世星灵守护者', requiredPoints: 3600, rarity: 'mythic', accentColor: '#f472b6', reward: { gems: 6000, equipTickets: 5, skillTickets: 5, companionTickets: 5, forks: 200 } },
];

/**
 * 12 个纯展示可佩戴荣誉称号
 */
export const TITLE_CATALOG: TitleDef[] = [
  { id: 'title_novice', name: '森林新芽', rarity: 'common', color: '#4ade80', unlockDesc: '荣誉段位达到 2 阶「森林旅者」', requireRank: 2 },
  { id: 'title_hunter', name: '秘境猎手', rarity: 'rare', color: '#38bdf8', unlockDesc: '荣誉段位达到 4 阶「秘境猎手」', requireRank: 4 },
  { id: 'title_commander', name: '史莱姆统帅', rarity: 'epic', color: '#a855f7', unlockDesc: '史莱姆招集令达到 3 阶（解锁 10 只史莱姆）', requireChain: { id: 'chain_slime_unlock', tier: 3 } },
  { id: 'title_scholar', name: '博学图鉴家', rarity: 'epic', color: '#c084fc', unlockDesc: '全图鉴收藏家达到 4 阶（收集 120 件图鉴）', requireChain: { id: 'chain_catalog', tier: 4 } },
  { id: 'title_ancient', name: '天选欧皇', rarity: 'legendary', color: '#f59e0b', unlockDesc: '达成高光成就「天选太古」', requireSingleId: 'hi_first_ancient' },
  { id: 'title_trait_master', name: '洗练宗师', rarity: 'legendary', color: '#fbbf24', unlockDesc: '达成高光成就「极品三 S」', requireSingleId: 'hi_first_sss_trait' },
  { id: 'title_clutch', name: '绝境孤勇者', rarity: 'epic', color: '#f97316', unlockDesc: '达成隐藏彩蛋「绝境挑灯」', requireSingleId: 'secret_clutch_boss' },
  { id: 'title_abyss', name: '深渊征服者', rarity: 'legendary', color: '#f43f5e', unlockDesc: '无尽魔塔征服者达到 4 阶（200 层）', requireChain: { id: 'chain_tower', tier: 4 } },
  { id: 'title_billion', name: '兆亿重击', rarity: 'legendary', color: '#fb7185', unlockDesc: '毁天灭地达到 4 阶（单次伤害突破 1T）', requireChain: { id: 'chain_max_hit', tier: 4 } },
  { id: 'title_star_lord', name: '星界领主', rarity: 'mythic', color: '#818cf8', unlockDesc: '荣誉段位达到 8 阶「星界领主」', requireRank: 8 },
  { id: 'title_fakeout', name: '奇迹见证者', rarity: 'mythic', color: '#34d399', unlockDesc: '达成隐藏彩蛋「欧皇降世」', requireSingleId: 'secret_fakeout' },
  { id: 'title_genesis', name: '创世星灵守护者', rarity: 'mythic', color: '#f472b6', unlockDesc: '荣誉段位达到 10 阶「创世星灵守护者」', requireRank: 10 },
];

export const TOTAL_POSSIBLE_POINTS: number =
  ACHIEVEMENT_CHAINS.reduce((sum, c) => sum + c.tiers.reduce((s, t) => s + t.points, 0), 0) +
  SINGLE_ACHIEVEMENTS.reduce((sum, a) => sum + a.points, 0);
