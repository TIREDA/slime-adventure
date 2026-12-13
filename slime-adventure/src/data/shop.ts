import { MECH_PASS_STAGE, SlimeId } from './slimes';

export type ShopCategory = 'featured' | 'pass' | 'gems' | 'rescue';

export type ShopCurrencyKind =
  | 'gems'
  | 'crystals'
  | 'forks'
  | 'ore'
  | 'traitPoints'
  | 'dungeonKeys'
  | 'reforgeStones'
  | 'dice'
  | 'eventTokens';

export type ShopPrivilegeKey = 'permanentBlessings' | 'offlineCap12h' | 'extraDailyKey' | 'adFree';

export type PermBadgeStatKey = 'atk' | 'bossDmg';

export type ShopReward =
  | { type: 'currency'; currency: ShopCurrencyKind; amount: number }
  | { type: 'collection_item'; itemId: string; amount: number }
  | { type: 'slime'; slimeId: SlimeId; duplicateCrystals: number }
  | { type: 'privilege'; privilege: ShopPrivilegeKey }
  | { type: 'perm_stat_badge'; badgeId: string; stat: PermBadgeStatKey; bonus: number }
  | { type: 'monthly_card'; days: number; dailyGems: number }
  | { type: 'stage_pass_unlock'; tier?: number }
  | { type: 'event_pass_unlock' };

export interface ShopProductDef {
  id: string;
  category: ShopCategory;
  name: string;
  subtitle: string;
  priceCny: number;
  purchaseLimit: number | null; // null 表示不限购
  firstDoubleGems?: number; // 首充双倍额外赠送钻石
  rewards: ShopReward[];
}

export const MONTHLY_CARD_DAILY_GEMS = 300;

export const PERM_BADGE_CAPS: Record<PermBadgeStatKey, number> = {
  atk: 1.0, // 独立战力徽章加法池上限 +100%
  bossDmg: 1.0, // Boss 增伤徽章加法池上限 +100%
};

export const SHOP_CATALOG: ShopProductDef[] = [
  {
    id: 'first_charge_flame',
    category: 'featured',
    name: '烈焰启程首充包',
    subtitle: '烈焰史莱姆 + 1,000 钻 + 30 经验水晶',
    priceCny: 6,
    purchaseLimit: 1,
    rewards: [
      { type: 'slime', slimeId: 'flame', duplicateCrystals: 80 },
      { type: 'currency', currency: 'gems', amount: 1000 },
      { type: 'currency', currency: 'crystals', amount: 30 },
    ],
  },
  {
    id: 'privilege_eternal',
    category: 'featured',
    name: '永恒祝福特权卡',
    subtitle: '全游戏免广告直领 + 三大祝福常驻 + 离线 12h + 每日副本钥匙 +1',
    priceCny: 18,
    purchaseLimit: 1,
    rewards: [
      { type: 'privilege', privilege: 'permanentBlessings' },
      { type: 'privilege', privilege: 'offlineCap12h' },
      { type: 'privilege', privilege: 'extraDailyKey' },
      { type: 'privilege', privilege: 'adFree' },
    ],
  },
  {
    id: 'monthly_card_30d',
    category: 'featured',
    name: '30 天钻石月卡',
    subtitle: '立得 1,000 钻 + 连续 30 天每日领 300 钻（可续期叠加）',
    priceCny: 30,
    purchaseLimit: null,
    rewards: [
      { type: 'currency', currency: 'gems', amount: 1000 },
      { type: 'monthly_card', days: 30, dailyGems: MONTHLY_CARD_DAILY_GEMS },
    ],
  },
  {
    id: 'pack_captain',
    category: 'featured',
    name: '幽灵船长航行包',
    subtitle: '传说史莱姆·幽灵船长 + 3,600 钻 + 80 经验水晶 + 60 叉子',
    priceCny: 68,
    purchaseLimit: 1,
    rewards: [
      { type: 'slime', slimeId: 'captain', duplicateCrystals: 150 },
      { type: 'currency', currency: 'gems', amount: 3600 },
      { type: 'currency', currency: 'crystals', amount: 80 },
      { type: 'currency', currency: 'forks', amount: 60 },
    ],
  },
  {
    id: 'pack_valkyrie',
    category: 'featured',
    name: '绯红女武神礼赞',
    subtitle: '神话史莱姆·绯红女武神 + 7,000 钻 + 160 经验水晶 + 200 洗练点',
    priceCny: 128,
    purchaseLimit: 1,
    rewards: [
      { type: 'slime', slimeId: 'valkyrie', duplicateCrystals: 240 },
      { type: 'currency', currency: 'gems', amount: 7000 },
      { type: 'currency', currency: 'crystals', amount: 160 },
      { type: 'currency', currency: 'traitPoints', amount: 200 },
    ],
  },
  {
    id: 'stage_pass_premium',
    category: 'pass',
    name: '冒险家推关战令 S1（进阶轨）',
    subtitle: '解锁 1-5 ~ 5-10 共 10 档高额进阶里程碑奖励',
    priceCny: 30,
    purchaseLimit: 1,
    rewards: [{ type: 'stage_pass_unlock', tier: 1 }],
  },
  {
    id: 'stage_pass_s2_premium',
    category: 'pass',
    name: '冒险家推关战令 S2（进阶轨）',
    subtitle: '解锁 6-5 ~ 10-10 共 10 档中后期稀缺构筑奖励',
    priceCny: 30,
    purchaseLimit: 1,
    rewards: [{ type: 'stage_pass_unlock', tier: 2 }],
  },
  {
    id: 'stage_pass_s3_premium',
    category: 'pass',
    name: '冒险家推关战令 S3（进阶轨）',
    subtitle: '解锁 11-5 ~ 15-10 共 10 档高阶重铸与洗练奖励',
    priceCny: 30,
    purchaseLimit: 1,
    rewards: [{ type: 'stage_pass_unlock', tier: 3 }],
  },
  {
    id: 'stage_pass_s4_premium',
    category: 'pass',
    name: '冒险家推关战令 S4（进阶轨）',
    subtitle: '解锁 16-5 ~ 20-10 共 10 档终局典藏里程碑奖励',
    priceCny: 30,
    purchaseLimit: 1,
    rewards: [{ type: 'stage_pass_unlock', tier: 4 }],
  },
  {
    id: 'event_pass_premium',
    category: 'pass',
    name: '14 天主题活动战令（进阶轨）',
    subtitle: '解锁当期主题活动 10 档进阶奖励（含额外行动点与代币）',
    priceCny: 30,
    purchaseLimit: null,
    rewards: [{ type: 'event_pass_unlock' }],
  },
  {
    id: 'rescue_pack_6',
    category: 'rescue',
    name: '卡关破局补给包（启程）',
    subtitle: '600 钻 + 25 经验水晶 + 20 遗物叉子（限时定向补给）',
    priceCny: 6,
    purchaseLimit: null,
    rewards: [
      { type: 'currency', currency: 'gems', amount: 600 },
      { type: 'currency', currency: 'crystals', amount: 25 },
      { type: 'currency', currency: 'forks', amount: 20 },
    ],
  },
  {
    id: 'rescue_pack_18',
    category: 'rescue',
    name: '卡关破局补给包（构筑）',
    subtitle: '1,800 钻 + 60 叉子 + 80 洗练点 + 5 重铸石',
    priceCny: 18,
    purchaseLimit: null,
    rewards: [
      { type: 'currency', currency: 'gems', amount: 1800 },
      { type: 'currency', currency: 'forks', amount: 60 },
      { type: 'currency', currency: 'traitPoints', amount: 80 },
      { type: 'currency', currency: 'reforgeStones', amount: 5 },
    ],
  },
  {
    id: 'gems_6',
    category: 'gems',
    name: '300 钻石',
    subtitle: '首充双倍额外赠 +300 钻',
    priceCny: 6,
    purchaseLimit: null,
    firstDoubleGems: 300,
    rewards: [{ type: 'currency', currency: 'gems', amount: 300 }],
  },
  {
    id: 'gems_30',
    category: 'gems',
    name: '1,500 钻石',
    subtitle: '首充双倍额外赠 +1,500 钻',
    priceCny: 30,
    purchaseLimit: null,
    firstDoubleGems: 1500,
    rewards: [{ type: 'currency', currency: 'gems', amount: 1500 }],
  },
  {
    id: 'gems_68',
    category: 'gems',
    name: '3,600 钻石',
    subtitle: '首充双倍额外赠 +3,600 钻',
    priceCny: 68,
    purchaseLimit: null,
    firstDoubleGems: 3600,
    rewards: [{ type: 'currency', currency: 'gems', amount: 3600 }],
  },
  {
    id: 'gems_128',
    category: 'gems',
    name: '7,000 钻石',
    subtitle: '首充双倍额外赠 +7,000 钻',
    priceCny: 128,
    purchaseLimit: null,
    firstDoubleGems: 7000,
    rewards: [{ type: 'currency', currency: 'gems', amount: 7000 }],
  },
  {
    id: 'gems_328',
    category: 'gems',
    name: '18,000 钻石',
    subtitle: '首充双倍额外赠 +18,000 钻',
    priceCny: 328,
    purchaseLimit: null,
    firstDoubleGems: 18000,
    rewards: [{ type: 'currency', currency: 'gems', amount: 18000 }],
  },
];

export interface StagePassMilestone {
  stageIndex: number;
  stageLabel: string;
  freeRewards: ShopReward[];
  premiumRewards: ShopReward[];
}

export const STAGE_PASS_MILESTONES: StagePassMilestone[] = [
  {
    stageIndex: 5,
    stageLabel: '1-5',
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 100 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 400 },
      { type: 'currency', currency: 'crystals', amount: 15 },
    ],
  },
  {
    stageIndex: 10,
    stageLabel: '1-10',
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 150 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 500 },
      { type: 'currency', currency: 'forks', amount: 60 },
    ],
  },
  {
    stageIndex: 15,
    stageLabel: '2-5',
    freeRewards: [{ type: 'currency', currency: 'forks', amount: 40 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 600 },
      { type: 'currency', currency: 'ore', amount: 40 },
    ],
  },
  {
    stageIndex: 20,
    stageLabel: '2-10',
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 200 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 800 },
      { type: 'currency', currency: 'traitPoints', amount: 120 },
    ],
  },
  {
    stageIndex: 25,
    stageLabel: '3-5',
    freeRewards: [{ type: 'currency', currency: 'ore', amount: 35 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 900 },
      { type: 'currency', currency: 'forks', amount: 120 },
    ],
  },
  {
    stageIndex: 30,
    stageLabel: '3-10',
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 400 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 1000 },
      { type: 'currency', currency: 'traitPoints', amount: 180 },
    ],
  },
  {
    stageIndex: 35,
    stageLabel: '4-5',
    freeRewards: [{ type: 'currency', currency: 'forks', amount: 80 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 1200 },
      { type: 'currency', currency: 'ore', amount: 90 },
    ],
  },
  {
    stageIndex: MECH_PASS_STAGE,
    stageLabel: '4-10',
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 500 }],
    premiumRewards: [
      { type: 'slime', slimeId: 'mech', duplicateCrystals: 120 },
      { type: 'currency', currency: 'gems', amount: 1400 },
      { type: 'currency', currency: 'traitPoints', amount: 240 },
    ],
  },
  {
    stageIndex: 45,
    stageLabel: '5-5',
    freeRewards: [{ type: 'currency', currency: 'ore', amount: 60 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 1600 },
      { type: 'currency', currency: 'forks', amount: 180 },
    ],
  },
  {
    stageIndex: 50,
    stageLabel: '5-10',
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 800 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 2000 },
      { type: 'currency', currency: 'traitPoints', amount: 350 },
    ],
  },
];

export function getShopProduct(productId: string): ShopProductDef | undefined {
  return SHOP_CATALOG.find((p) => p.id === productId);
}

export interface StagePassTierDef {
  tier: number;
  name: string;
  productId: string;
  unlockMinStage: number; // 解锁该期所需到达的最高关（S1 为 1，S2 为 50 即 5-10）
  milestones: StagePassMilestone[];
}

function buildRelayStagePassMilestones(tier: number): StagePassMilestone[] {
  const startChapter = (tier - 1) * 5 + 1;
  const list: StagePassMilestone[] = [];
  for (let i = 0; i < 10; i++) {
    const chapter = startChapter + Math.floor(i / 2);
    const subStage = i % 2 === 0 ? 5 : 10;
    const stageIndex = (chapter - 1) * 10 + subStage;
    const scale = tier;
    const isChapterEnd = subStage === 10;
    list.push({
      stageIndex,
      stageLabel: `${chapter}-${subStage}`,
      freeRewards: isChapterEnd
        ? [{ type: 'currency', currency: 'gems', amount: 300 + scale * 120 }]
        : [{ type: 'currency', currency: i % 4 === 0 ? 'forks' : 'ore', amount: 40 + scale * 25 }],
      premiumRewards: isChapterEnd
        ? [
            { type: 'currency', currency: 'gems', amount: 900 + scale * 300 },
            { type: 'currency', currency: 'traitPoints', amount: 140 + scale * 60 },
            { type: 'currency', currency: 'reforgeStones', amount: 3 + scale * 2 },
          ]
        : [
            { type: 'currency', currency: 'gems', amount: 700 + scale * 220 },
            { type: 'currency', currency: 'forks', amount: 90 + scale * 40 },
          ],
    });
  }
  return list;
}

export const STAGE_PASS_TIERS: StagePassTierDef[] = [
  {
    tier: 1,
    name: '推关战令 S1（1-5 ~ 5-10）',
    productId: 'stage_pass_premium',
    unlockMinStage: 1,
    milestones: STAGE_PASS_MILESTONES,
  },
  {
    tier: 2,
    name: '推关战令 S2（6-5 ~ 10-10）',
    productId: 'stage_pass_s2_premium',
    unlockMinStage: 50,
    milestones: buildRelayStagePassMilestones(2),
  },
  {
    tier: 3,
    name: '推关战令 S3（11-5 ~ 15-10）',
    productId: 'stage_pass_s3_premium',
    unlockMinStage: 100,
    milestones: buildRelayStagePassMilestones(3),
  },
  {
    tier: 4,
    name: '推关战令 S4（16-5 ~ 20-10）',
    productId: 'stage_pass_s4_premium',
    unlockMinStage: 150,
    milestones: buildRelayStagePassMilestones(4),
  },
];

export const ALL_STAGE_PASS_MILESTONES: StagePassMilestone[] = STAGE_PASS_TIERS.flatMap((t) => t.milestones);

export function getStagePassTierByStage(stageIndex: number): StagePassTierDef | undefined {
  return STAGE_PASS_TIERS.find((t) => t.milestones.some((m) => m.stageIndex === stageIndex));
}

export interface EventPassMilestone {
  tierIndex: number;
  requiredScore: number;
  freeRewards: ShopReward[];
  premiumRewards: ShopReward[];
}

export const EVENT_PASS_MILESTONES: EventPassMilestone[] = [
  {
    tierIndex: 0,
    requiredScore: 100,
    freeRewards: [{ type: 'currency', currency: 'dice', amount: 2 }],
    premiumRewards: [
      { type: 'currency', currency: 'dice', amount: 5 },
      { type: 'currency', currency: 'gems', amount: 300 },
    ],
  },
  {
    tierIndex: 1,
    requiredScore: 220,
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 150 }],
    premiumRewards: [
      { type: 'currency', currency: 'eventTokens', amount: 60 },
      { type: 'currency', currency: 'forks', amount: 40 },
    ],
  },
  {
    tierIndex: 2,
    requiredScore: 360,
    freeRewards: [{ type: 'currency', currency: 'reforgeStones', amount: 3 }],
    premiumRewards: [
      { type: 'currency', currency: 'dice', amount: 6 },
      { type: 'currency', currency: 'reforgeStones', amount: 8 },
    ],
  },
  {
    tierIndex: 3,
    requiredScore: 520,
    freeRewards: [{ type: 'currency', currency: 'dice', amount: 3 }],
    premiumRewards: [
      { type: 'currency', currency: 'eventTokens', amount: 80 },
      { type: 'currency', currency: 'traitPoints', amount: 90 },
    ],
  },
  {
    tierIndex: 4,
    requiredScore: 700,
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 260 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 800 },
      { type: 'currency', currency: 'forks', amount: 70 },
    ],
  },
  {
    tierIndex: 5,
    requiredScore: 900,
    freeRewards: [{ type: 'currency', currency: 'traitPoints', amount: 40 }],
    premiumRewards: [
      { type: 'currency', currency: 'dice', amount: 8 },
      { type: 'currency', currency: 'reforgeStones', amount: 12 },
    ],
  },
  {
    tierIndex: 6,
    requiredScore: 1120,
    freeRewards: [{ type: 'currency', currency: 'dice', amount: 3 }],
    premiumRewards: [
      { type: 'currency', currency: 'eventTokens', amount: 120 },
      { type: 'currency', currency: 'traitPoints', amount: 140 },
    ],
  },
  {
    tierIndex: 7,
    requiredScore: 1360,
    freeRewards: [{ type: 'currency', currency: 'gems', amount: 350 }],
    premiumRewards: [
      { type: 'currency', currency: 'gems', amount: 1200 },
      { type: 'currency', currency: 'forks', amount: 100 },
    ],
  },
  {
    tierIndex: 8,
    requiredScore: 1620,
    freeRewards: [{ type: 'currency', currency: 'reforgeStones', amount: 5 }],
    premiumRewards: [
      { type: 'currency', currency: 'dice', amount: 10 },
      { type: 'currency', currency: 'reforgeStones', amount: 16 },
    ],
  },
  {
    tierIndex: 9,
    requiredScore: 1900,
    freeRewards: [{ type: 'currency', currency: 'eventTokens', amount: 100 }],
    premiumRewards: [
      { type: 'currency', currency: 'eventTokens', amount: 220 },
      { type: 'currency', currency: 'gems', amount: 1800 },
    ],
  },
];
