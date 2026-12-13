import { MECH_PASS_STAGE, SlimeId } from './slimes';

export type ShopCategory = 'featured' | 'pass' | 'gems';

export type ShopCurrencyKind = 'gems' | 'crystals' | 'forks' | 'ore' | 'traitPoints' | 'dungeonKeys';

export type ShopPrivilegeKey = 'permanentBlessings' | 'offlineCap12h' | 'extraDailyKey';

export type PermBadgeStatKey = 'atk' | 'bossDmg';

export type ShopReward =
  | { type: 'currency'; currency: ShopCurrencyKind; amount: number }
  | { type: 'collection_item'; itemId: string; amount: number }
  | { type: 'slime'; slimeId: SlimeId; duplicateCrystals: number }
  | { type: 'privilege'; privilege: ShopPrivilegeKey }
  | { type: 'perm_stat_badge'; badgeId: string; stat: PermBadgeStatKey; bonus: number }
  | { type: 'monthly_card'; days: number; dailyGems: number }
  | { type: 'stage_pass_unlock' };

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
    subtitle: '三大祝福永久常驻 + 离线 12h 上限 + 每日副本钥匙 +1',
    priceCny: 18,
    purchaseLimit: 1,
    rewards: [
      { type: 'privilege', privilege: 'permanentBlessings' },
      { type: 'privilege', privilege: 'offlineCap12h' },
      { type: 'privilege', privilege: 'extraDailyKey' },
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
    name: '冒险家推关战令（进阶轨）',
    subtitle: '解锁 1-5 ~ 5-10 共 10 档高额进阶里程碑奖励',
    priceCny: 30,
    purchaseLimit: 1,
    rewards: [{ type: 'stage_pass_unlock' }],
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
