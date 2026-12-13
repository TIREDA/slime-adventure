export type WeeklyEventType = 'summon_carnival' | 'mine_gold_rush' | 'forge_reroll' | 'world_boss';
export type BiweeklyThemeType = 'star_monopoly' | 'deep_sea_flip' | 'goblin_festival' | 'dragon_celebration';

export interface WeeklyMilestone {
  target: number;
  gems: number;
  reforgeStones?: number;
  traitPoints?: number;
  forks?: number;
  mythicShards?: number;
}

export interface WeeklyEventMeta {
  type: WeeklyEventType;
  name: string;
  desc: string;
  milestones: WeeklyMilestone[];
}

export const WEEKLY_EVENTS: WeeklyEventMeta[] = [
  {
    type: 'summon_carnival',
    name: '召唤狂欢周',
    desc: '累计三池抽卡次数，阶梯返还钻石与神话碎片',
    milestones: [
      { target: 50, gems: 300 },
      { target: 150, gems: 600, mythicShards: 1 },
      { target: 350, gems: 1000, mythicShards: 2 },
      { target: 800, gems: 1800, mythicShards: 3 },
    ],
  },
  {
    type: 'mine_gold_rush',
    name: '秘境大掘金',
    desc: '消耗镐子/炸弹/钻头挖掘矿层，赢取叉子与重铸石',
    milestones: [
      { target: 20, gems: 250, forks: 30 },
      { target: 50, gems: 500, reforgeStones: 8, forks: 50 },
      { target: 120, gems: 900, reforgeStones: 16, forks: 90 },
      { target: 250, gems: 1500, mythicShards: 2, forks: 150 },
    ],
  },
  {
    type: 'forge_reroll',
    name: '锻造与洗练周',
    desc: '进行装备 5 合 1、副词条重铸、特性洗练或遗物升级',
    milestones: [
      { target: 15, gems: 250, traitPoints: 40 },
      { target: 40, gems: 550, reforgeStones: 10, traitPoints: 80 },
      { target: 90, gems: 950, reforgeStones: 20, forks: 80 },
      { target: 180, gems: 1600, mythicShards: 2, traitPoints: 150 },
    ],
  },
  {
    type: 'world_boss',
    name: '世界 Boss 讨伐周',
    desc: '每日挑战巨型世界 Boss 累计伤害，产出海量钻石与神话碎片',
    milestones: [
      { target: 1, gems: 300 },
      { target: 3, gems: 650, forks: 40 },
      { target: 6, gems: 1100, mythicShards: 2 },
      { target: 10, gems: 2000, mythicShards: 4 },
    ],
  },
];

export const BIWEEKLY_THEMES: Array<{ type: BiweeklyThemeType; name: string; desc: string }> = [
  { type: 'star_monopoly', name: '星界大富翁', desc: '掷骰走棋盘，踩倍增格赢活动代币兑换限定史莱姆' },
  { type: 'deep_sea_flip', name: '深海翻牌寻宝', desc: '翻开深海秘宝格收集活动代币（兼容大富翁代币兑换）' },
  { type: 'goblin_festival', name: '愤怒哥布林节', desc: '讨伐黄金哥布林军团赢取节庆代币' },
  { type: 'dragon_celebration', name: '龙族庆典', desc: '孵化龙蛋冲进度解锁庆典商店大奖' },
];

export type MonopolyTileKind = 'start' | 'gems' | 'tokens' | 'reforge' | 'trait' | 'forks' | 'multiplier' | 'chest';

export interface MonopolyTile {
  index: number;
  kind: MonopolyTileKind;
  label: string;
  amount: number;
}

export const MONOPOLY_BOARD: MonopolyTile[] = [
  { index: 0, kind: 'start', label: '起点·双倍代币', amount: 40 },
  { index: 1, kind: 'tokens', label: '星界币 +20', amount: 20 },
  { index: 2, kind: 'gems', label: '钻石 +120', amount: 120 },
  { index: 3, kind: 'reforge', label: '重铸石 +3', amount: 3 },
  { index: 4, kind: 'tokens', label: '星界币 +30', amount: 30 },
  { index: 5, kind: 'multiplier', label: '下步双倍!', amount: 2 },
  { index: 6, kind: 'trait', label: '洗练点 +30', amount: 30 },
  { index: 7, kind: 'forks', label: '叉子 +25', amount: 25 },
  { index: 8, kind: 'gems', label: '钻石 +200', amount: 200 },
  { index: 9, kind: 'chest', label: '星界宝箱', amount: 60 },
  { index: 10, kind: 'tokens', label: '星界币 +25', amount: 25 },
  { index: 11, kind: 'reforge', label: '重铸石 +4', amount: 4 },
  { index: 12, kind: 'gems', label: '钻石 +150', amount: 150 },
  { index: 13, kind: 'multiplier', label: '下步双倍!', amount: 2 },
  { index: 14, kind: 'trait', label: '洗练点 +45', amount: 45 },
  { index: 15, kind: 'tokens', label: '星界币 +35', amount: 35 },
  { index: 16, kind: 'forks', label: '叉子 +35', amount: 35 },
  { index: 17, kind: 'gems', label: '钻石 +260', amount: 260 },
  { index: 18, kind: 'tokens', label: '星界币 +40', amount: 40 },
  { index: 19, kind: 'chest', label: '终极宝库', amount: 80 },
];

export interface EventShopItem {
  id: string;
  name: string;
  costTokens: number;
  limit: number;
  rewardType: 'slime' | 'reforge' | 'trait' | 'forks' | 'gems' | 'mythicShard';
  slimeId?: 'pudding' | 'sakura' | 'archmage' | 'traveler';
  amount: number;
}

export const EVENT_SHOP_CATALOG: EventShopItem[] = [
  { id: 'ev_pudding', name: '蜜糖布丁（史诗史莱姆）', costTokens: 120, limit: 1, rewardType: 'slime', slimeId: 'pudding', amount: 1 },
  { id: 'ev_sakura', name: '樱花剑豪（传说史莱姆）', costTokens: 260, limit: 1, rewardType: 'slime', slimeId: 'sakura', amount: 1 },
  { id: 'ev_archmage', name: '星界大魔导（神话史莱姆）', costTokens: 480, limit: 1, rewardType: 'slime', slimeId: 'archmage', amount: 1 },
  { id: 'ev_traveler', name: '时间旅者（神话史莱姆）', costTokens: 480, limit: 1, rewardType: 'slime', slimeId: 'traveler', amount: 1 },
  { id: 'ev_shards', name: '神话星灵碎片 ×2', costTokens: 150, limit: 5, rewardType: 'mythicShard', amount: 2 },
  { id: 'ev_reforge', name: '装备重铸石 ×10', costTokens: 60, limit: 10, rewardType: 'reforge', amount: 10 },
  { id: 'ev_trait', name: '特性洗练点 ×80', costTokens: 50, limit: 10, rewardType: 'trait', amount: 80 },
  { id: 'ev_forks', name: '遗物叉子 ×60', costTokens: 50, limit: 10, rewardType: 'forks', amount: 60 },
  { id: 'ev_gems', name: '钻石补给 ×500', costTokens: 70, limit: 10, rewardType: 'gems', amount: 500 },
];

export interface TowerBossRule {
  floor: number;
  isMechanicBoss: boolean;
  ruleName: string;
  ruleDesc: string;
  /** 需要的最小主线关卡估算门槛（保障数值线性可控） */
  recommendedStage: number;
}

export function getTowerBossRule(floor: number): TowerBossRule {
  const recommendedStage = Math.max(1, Math.floor(1 + (floor - 1) * 0.45));
  if (floor % 5 !== 0) {
    return {
      floor,
      isMechanicBoss: false,
      ruleName: '深渊魔物',
      ruleDesc: '常规爬塔层，稳步推进即可',
      recommendedStage,
    };
  }
  const mod = Math.floor(floor / 5) % 4;
  if (mod === 1) {
    return {
      floor,
      isMechanicBoss: true,
      ruleName: '铁壁石像（物理高抗）',
      ruleDesc: '推荐搭配高阶主动技能与元素 Combo 破关',
      recommendedStage: recommendedStage + 1,
    };
  }
  if (mod === 2) {
    return {
      floor,
      isMechanicBoss: true,
      ruleName: '幻影魔眼（暴击免疫）',
      ruleDesc: '推荐依赖毒伤/灼烧持续伤害与同伴输出',
      recommendedStage: recommendedStage + 1,
    };
  }
  if (mod === 3) {
    return {
      floor,
      isMechanicBoss: true,
      ruleName: '狂潮领主（小怪召唤）',
      ruleDesc: '推荐群攻技能与范围弹幕清场',
      recommendedStage: recommendedStage + 1,
    };
  }
  return {
    floor,
    isMechanicBoss: true,
    ruleName: '深渊守卫（限时护盾）',
    ruleDesc: '每 10/50/100 层掉落重磅大奖与神话碎片',
    recommendedStage: recommendedStage + 2,
  };
}

export interface DeepSeaTile {
  index: number;
  kind: 'tokens' | 'gems' | 'reforge' | 'chest' | 'key';
  label: string;
  amount: number;
  revealed: boolean;
}

export function createDeepSeaBoard(round = 1): DeepSeaTile[] {
  const templates: Array<Omit<DeepSeaTile, 'index' | 'revealed'>> = [
    { kind: 'tokens', label: '珊瑚代币', amount: 25 },
    { kind: 'tokens', label: '珍珠代币', amount: 30 },
    { kind: 'gems', label: '海蓝钻石', amount: 140 },
    { kind: 'reforge', label: '深海重铸石', amount: 3 },
    { kind: 'tokens', label: '珊瑚代币', amount: 25 },
    { kind: 'chest', label: '沉船宝箱', amount: 55 },
    { kind: 'gems', label: '海蓝钻石', amount: 180 },
    { kind: 'tokens', label: '珍珠代币', amount: 35 },
    { kind: 'reforge', label: '深海重铸石', amount: 4 },
    { kind: 'tokens', label: '海神徽记', amount: 40 },
    { kind: 'chest', label: '龙宫宝匣', amount: 65 },
    { kind: 'key', label: '深海密钥·全盘刷新', amount: 45 },
  ];
  // 根据轮次做确定性洗牌，保证每轮分布不同且可预期
  const list = templates.map((t, i) => ({ ...t, index: i, revealed: false }));
  for (let i = list.length - 1; i > 0; i--) {
    const j = (i * 7 + round * 5) % (i + 1);
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list.map((t, idx) => ({ ...t, index: idx }));
}

export interface TowerSeasonAffix {
  id: string;
  name: string;
  desc: string;
}

export const TOWER_SEASON_AFFIXES: TowerSeasonAffix[] = [
  { id: 'skill_surge', name: '奥术涌动季', desc: '主动技能与元素 Combo 构筑表现更突出' },
  { id: 'crit_fury', name: '狂暴会心季', desc: '高暴击率与暴伤遗物流派爬塔效率提升' },
  { id: 'companion_rally', name: '萌宠协战季', desc: '同种族同伴羁绊与进化形态优势放大' },
  { id: 'boss_breaker', name: '破甲攻坚季', desc: 'Boss 增伤与双特性预设切盘收益最高' },
];

export interface TowerSeasonMilestone {
  deltaFloors: number;
  gems: number;
  reforgeStones: number;
  traitPoints: number;
  forks: number;
}

export const TOWER_SEASON_MILESTONES: TowerSeasonMilestone[] = [
  { deltaFloors: 5, gems: 250, reforgeStones: 3, traitPoints: 30, forks: 25 },
  { deltaFloors: 15, gems: 450, reforgeStones: 6, traitPoints: 60, forks: 45 },
  { deltaFloors: 30, gems: 750, reforgeStones: 10, traitPoints: 100, forks: 75 },
  { deltaFloors: 50, gems: 1200, reforgeStones: 16, traitPoints: 160, forks: 110 },
  { deltaFloors: 80, gems: 1800, reforgeStones: 24, traitPoints: 240, forks: 160 },
];

export interface EventSchedulerSaveData {
  lastUtc8Day: number;
  lastUtc8Week: number;
  lastUtc8Biweek: number;
  debugDayOffset: number;
  debugWeekOffset: number;
  debugBiweekOffset: number;
  towerFloor: number;
  towerSeasonBaseFloor?: number;
  towerSeasonClaimed?: number[];
  trialClearedDay: number;
  weeklyScore: number;
  weeklyClaimed: number[];
  worldBossAttemptsToday: number;
  diceCount: number;
  monopolyPos: number;
  monopolyLap: number;
  monopolyNextMult: number;
  flipBoard?: DeepSeaTile[];
  flipRound?: number;
  goblinCombo?: number;
  goblinKills?: number;
  dragonEggProgress?: number;
  dragonHatchedCount?: number;
  eventTokens: number;
  eventPassScore?: number;
  eventShopBought: Record<string, number>;
  mythicShards: number;
}

const UTC8_OFFSET_MS = 8 * 3600 * 1000;
const DAY_MS = 24 * 3600 * 1000;

export function getUtc8DayIndex(nowMs = Date.now(), dayOffset = 0): number {
  return Math.floor((nowMs + UTC8_OFFSET_MS) / DAY_MS) + dayOffset;
}

export function getUtc8Weekday(dayIndex: number): number {
  // 1970-01-01 为周四 (4)，返回 0=周日, 1=周一 ... 6=周六
  return (((dayIndex + 4) % 7) + 7) % 7;
}

export function getDailyTrialInfo(weekday: number): { name: string; bonusDesc: string; rewardLabel: string } {
  if (weekday === 0) {
    return { name: '全试炼双倍日', bonusDesc: '全元素与全种族双倍掉落', rewardLabel: '钻石 +250 / 重铸石 +4 / 水晶 +60' };
  }
  if (weekday === 1 || weekday === 3 || weekday === 5) {
    return { name: '元素试炼塔', bonusDesc: '指定元素技能伤害 +100%', rewardLabel: '钻石 +150 / 重铸石 +3 / 洗练点 +30' };
  }
  return { name: '种族试炼塔', bonusDesc: '指定种族同伴伤害 +100%', rewardLabel: '钻石 +150 / 进化水晶 +50 / 叉子 +25' };
}

export class EventScheduler {
  public lastUtc8Day: number;
  public lastUtc8Week: number;
  public lastUtc8Biweek: number;
  public debugDayOffset = 0;
  public debugWeekOffset = 0;
  public debugBiweekOffset = 0;

  public towerFloor = 1;
  public towerSeasonBaseFloor = 1;
  public towerSeasonClaimed: number[] = [];
  public trialClearedDay = -1;
  public weeklyScore = 0;
  public weeklyClaimed: number[] = [];
  public worldBossAttemptsToday = 3;

  public diceCount = 5;
  public monopolyPos = 0;
  public monopolyLap = 0;
  public monopolyNextMult = 1;
  public flipBoard: DeepSeaTile[] = createDeepSeaBoard(1);
  public flipRound = 1;
  public goblinCombo = 0;
  public goblinKills = 0;
  public dragonEggProgress = 0;
  public dragonHatchedCount = 0;
  public eventTokens = 0;
  public eventPassScore = 0;
  public eventShopBought: Record<string, number> = {};
  public mythicShards = 0;

  constructor(saved?: EventSchedulerSaveData | null) {
    const curDay = getUtc8DayIndex();
    const curWeek = Math.floor(curDay / 7);
    const curBiweek = Math.floor(curDay / 14);

    if (saved) {
      this.debugDayOffset = saved.debugDayOffset ?? 0;
      this.debugWeekOffset = saved.debugWeekOffset ?? 0;
      this.debugBiweekOffset = saved.debugBiweekOffset ?? 0;
      this.lastUtc8Day = saved.lastUtc8Day ?? curDay;
      this.lastUtc8Week = saved.lastUtc8Week ?? curWeek;
      this.lastUtc8Biweek = saved.lastUtc8Biweek ?? curBiweek;
      this.towerFloor = Math.max(1, Math.min(1001, saved.towerFloor ?? 1));
      this.towerSeasonBaseFloor = Math.max(1, Math.min(this.towerFloor, saved.towerSeasonBaseFloor ?? this.towerFloor));
      this.towerSeasonClaimed = Array.isArray(saved.towerSeasonClaimed) ? [...saved.towerSeasonClaimed] : [];
      this.trialClearedDay = saved.trialClearedDay ?? -1;
      this.weeklyScore = Math.max(0, saved.weeklyScore ?? 0);
      this.weeklyClaimed = Array.isArray(saved.weeklyClaimed) ? [...saved.weeklyClaimed] : [];
      this.worldBossAttemptsToday = saved.worldBossAttemptsToday ?? 3;
      this.diceCount = Math.max(0, saved.diceCount ?? 5);
      this.monopolyPos = Math.max(0, Math.min(MONOPOLY_BOARD.length - 1, saved.monopolyPos ?? 0));
      this.monopolyLap = Math.max(0, saved.monopolyLap ?? 0);
      this.monopolyNextMult = Math.max(1, saved.monopolyNextMult ?? 1);
      this.flipRound = Math.max(1, saved.flipRound ?? 1);
      this.flipBoard =
        Array.isArray(saved.flipBoard) && saved.flipBoard.length === 12
          ? saved.flipBoard.map((t, idx) => ({ ...t, index: idx }))
          : createDeepSeaBoard(this.flipRound);
      this.goblinCombo = Math.max(0, saved.goblinCombo ?? 0);
      this.goblinKills = Math.max(0, saved.goblinKills ?? 0);
      this.dragonEggProgress = Math.max(0, Math.min(99, saved.dragonEggProgress ?? 0));
      this.dragonHatchedCount = Math.max(0, saved.dragonHatchedCount ?? 0);
      this.eventTokens = Math.max(0, saved.eventTokens ?? 0);
      this.eventPassScore = Math.max(0, saved.eventPassScore ?? 0);
      this.eventShopBought = { ...(saved.eventShopBought ?? {}) };
      this.mythicShards = Math.max(0, saved.mythicShards ?? 0);
    } else {
      this.lastUtc8Day = curDay;
      this.lastUtc8Week = curWeek;
      this.lastUtc8Biweek = curBiweek;
    }
  }

  public exportSave(): EventSchedulerSaveData {
    return {
      lastUtc8Day: this.lastUtc8Day,
      lastUtc8Week: this.lastUtc8Week,
      lastUtc8Biweek: this.lastUtc8Biweek,
      debugDayOffset: this.debugDayOffset,
      debugWeekOffset: this.debugWeekOffset,
      debugBiweekOffset: this.debugBiweekOffset,
      towerFloor: this.towerFloor,
      towerSeasonBaseFloor: this.towerSeasonBaseFloor,
      towerSeasonClaimed: [...this.towerSeasonClaimed],
      trialClearedDay: this.trialClearedDay,
      weeklyScore: this.weeklyScore,
      weeklyClaimed: [...this.weeklyClaimed],
      worldBossAttemptsToday: this.worldBossAttemptsToday,
      diceCount: this.diceCount,
      monopolyPos: this.monopolyPos,
      monopolyLap: this.monopolyLap,
      monopolyNextMult: this.monopolyNextMult,
      flipBoard: this.flipBoard.map((t) => ({ ...t })),
      flipRound: this.flipRound,
      goblinCombo: this.goblinCombo,
      goblinKills: this.goblinKills,
      dragonEggProgress: this.dragonEggProgress,
      dragonHatchedCount: this.dragonHatchedCount,
      eventTokens: this.eventTokens,
      eventPassScore: this.eventPassScore,
      eventShopBought: { ...this.eventShopBought },
      mythicShards: this.mythicShards,
    };
  }

  public getCurrentDayIndex(nowMs = Date.now()): number {
    return getUtc8DayIndex(nowMs, this.debugDayOffset);
  }

  public getCurrentWeekIndex(nowMs = Date.now()): number {
    return Math.floor(this.getCurrentDayIndex(nowMs) / 7) + this.debugWeekOffset;
  }

  public getCurrentBiweekIndex(nowMs = Date.now()): number {
    return Math.floor(this.getCurrentDayIndex(nowMs) / 14) + this.debugBiweekOffset;
  }

  public getActiveWeeklyEvent(nowMs = Date.now()): WeeklyEventMeta {
    const idx = ((this.getCurrentWeekIndex(nowMs) % WEEKLY_EVENTS.length) + WEEKLY_EVENTS.length) % WEEKLY_EVENTS.length;
    return WEEKLY_EVENTS[idx];
  }

  public getActiveBiweeklyTheme(nowMs = Date.now()) {
    const idx =
      ((this.getCurrentBiweekIndex(nowMs) % BIWEEKLY_THEMES.length) + BIWEEKLY_THEMES.length) % BIWEEKLY_THEMES.length;
    return BIWEEKLY_THEMES[idx];
  }

  /** 同步自然日 / 周 / 14 天跨期刷新，返回是否发生跨天 */
  public syncClock(nowMs = Date.now()): { dayChanged: boolean; weekChanged: boolean; biweekChanged: boolean } {
    const day = this.getCurrentDayIndex(nowMs);
    const week = this.getCurrentWeekIndex(nowMs);
    const biweek = this.getCurrentBiweekIndex(nowMs);

    const dayChanged = day !== this.lastUtc8Day;
    const weekChanged = week !== this.lastUtc8Week;
    const biweekChanged = biweek !== this.lastUtc8Biweek;

    if (dayChanged) {
      this.lastUtc8Day = day;
      this.worldBossAttemptsToday = 3;
      this.diceCount += 3; // 每日登录送 3 枚星界骰子
    }
    if (weekChanged) {
      this.lastUtc8Week = week;
      this.weeklyScore = 0;
      this.weeklyClaimed = [];
    }
    if (biweekChanged) {
      this.lastUtc8Biweek = biweek;
      this.monopolyPos = 0;
      this.monopolyLap = 0;
      this.monopolyNextMult = 1;
      this.flipRound = 1;
      this.flipBoard = createDeepSeaBoard(1);
      this.goblinCombo = 0;
      this.goblinKills = 0;
      this.dragonEggProgress = 0;
      this.dragonHatchedCount = 0;
      this.diceCount += 5;
      this.eventPassScore = 0;
      this.eventShopBought = {};
      this.towerSeasonBaseFloor = this.towerFloor;
      this.towerSeasonClaimed = [];
    }

    return { dayChanged, weekChanged, biweekChanged };
  }

  public getTowerSeasonInfo(nowMs = Date.now()): {
    seasonId: number;
    affix: TowerSeasonAffix;
    seasonProgress: number;
    claimed: number[];
    milestones: TowerSeasonMilestone[];
  } {
    const seasonId = this.getCurrentBiweekIndex(nowMs);
    const idx = ((seasonId % TOWER_SEASON_AFFIXES.length) + TOWER_SEASON_AFFIXES.length) % TOWER_SEASON_AFFIXES.length;
    return {
      seasonId,
      affix: TOWER_SEASON_AFFIXES[idx],
      seasonProgress: Math.max(0, this.towerFloor - this.towerSeasonBaseFloor),
      claimed: [...this.towerSeasonClaimed],
      milestones: TOWER_SEASON_MILESTONES,
    };
  }

  public claimTowerSeasonMilestone(index: number): TowerSeasonMilestone | null {
    const ms = TOWER_SEASON_MILESTONES[index];
    const progress = Math.max(0, this.towerFloor - this.towerSeasonBaseFloor);
    if (!ms || this.towerSeasonClaimed.includes(index) || progress < ms.deltaFloors) {
      return null;
    }
    this.towerSeasonClaimed.push(index);
    return ms;
  }

  public recordWeeklyProgress(type: WeeklyEventType, delta: number, nowMs = Date.now()): void {
    if (delta <= 0) return;
    if (this.getActiveWeeklyEvent(nowMs).type === type) {
      this.weeklyScore += delta;
    }
  }

  public claimWeeklyMilestone(index: number, nowMs = Date.now()): WeeklyMilestone | null {
    const ev = this.getActiveWeeklyEvent(nowMs);
    const ms = ev.milestones[index];
    if (!ms || this.weeklyClaimed.includes(index) || this.weeklyScore < ms.target) return null;
    this.weeklyClaimed.push(index);
    return ms;
  }

  public rollMonopolyDice(fixedRoll?: number): {
    ok: boolean;
    roll: number;
    tile: MonopolyTile;
    passedStart: boolean;
    mult: number;
    tokensGained: number;
    gemsGained: number;
    reforgeGained: number;
    traitGained: number;
    forksGained: number;
  } {
    if (this.diceCount <= 0) {
      return {
        ok: false,
        roll: 0,
        tile: MONOPOLY_BOARD[this.monopolyPos],
        passedStart: false,
        mult: 1,
        tokensGained: 0,
        gemsGained: 0,
        reforgeGained: 0,
        traitGained: 0,
        forksGained: 0,
      };
    }

    this.diceCount -= 1;
    const roll = fixedRoll !== undefined ? Math.max(1, Math.min(6, fixedRoll)) : 1 + Math.floor(Math.random() * 6);
    const prevPos = this.monopolyPos;
    const nextRaw = prevPos + roll;
    const passedStart = nextRaw >= MONOPOLY_BOARD.length;
    this.monopolyPos = nextRaw % MONOPOLY_BOARD.length;
    if (passedStart) this.monopolyLap += 1;

    const tile = MONOPOLY_BOARD[this.monopolyPos];
    const mult = this.monopolyNextMult;
    this.monopolyNextMult = 1;

    let tokensGained = passedStart ? 30 : 10;
    let gemsGained = 0;
    let reforgeGained = 0;
    let traitGained = 0;
    let forksGained = 0;

    if (tile.kind === 'start' || tile.kind === 'tokens' || tile.kind === 'chest') {
      tokensGained += tile.amount * mult;
    } else if (tile.kind === 'gems') {
      gemsGained = tile.amount * mult;
    } else if (tile.kind === 'reforge') {
      reforgeGained = tile.amount * mult;
    } else if (tile.kind === 'trait') {
      traitGained = tile.amount * mult;
    } else if (tile.kind === 'forks') {
      forksGained = tile.amount * mult;
    } else if (tile.kind === 'multiplier') {
      this.monopolyNextMult = 2;
    }

    this.eventTokens += tokensGained;
    this.eventPassScore += tokensGained;

    return {
      ok: true,
      roll,
      tile,
      passedStart,
      mult,
      tokensGained,
      gemsGained,
      reforgeGained,
      traitGained,
      forksGained,
    };
  }

  /** 深海翻牌寻宝：消耗 1 行动点翻开指定格（index < 0 时自动翻下一未翻格） */
  public flipDeepSeaTile(index = -1): {
    ok: boolean;
    tile?: DeepSeaTile;
    boardCleared: boolean;
    tokensGained: number;
    gemsGained: number;
    reforgeGained: number;
  } {
    if (this.diceCount <= 0) {
      return { ok: false, boardCleared: false, tokensGained: 0, gemsGained: 0, reforgeGained: 0 };
    }
    const target =
      index >= 0 && index < this.flipBoard.length && !this.flipBoard[index].revealed
        ? this.flipBoard[index]
        : this.flipBoard.find((t) => !t.revealed);
    if (!target) {
      return { ok: false, boardCleared: false, tokensGained: 0, gemsGained: 0, reforgeGained: 0 };
    }

    this.diceCount -= 1;
    target.revealed = true;
    const revealedTile = { ...target };

    let tokensGained = 10;
    let gemsGained = 0;
    let reforgeGained = 0;
    if (target.kind === 'tokens' || target.kind === 'chest' || target.kind === 'key') {
      tokensGained += target.amount;
    } else if (target.kind === 'gems') {
      gemsGained = target.amount;
    } else if (target.kind === 'reforge') {
      reforgeGained = target.amount;
    }

    const allRevealed = this.flipBoard.every((t) => t.revealed);
    const boardCleared = target.kind === 'key' || allRevealed;
    if (boardCleared) {
      tokensGained += 25;
      this.flipRound += 1;
      this.flipBoard = createDeepSeaBoard(this.flipRound);
    }

    this.eventTokens += tokensGained;
    this.eventPassScore += tokensGained;
    return {
      ok: true,
      tile: revealedTile,
      boardCleared,
      tokensGained,
      gemsGained,
      reforgeGained,
    };
  }

  /** 愤怒哥布林节：消耗 1 行动点讨伐黄金哥布林（每 5 连击必暴击或 25% 概率暴击） */
  public raidGoblinFestival(fixedCrit?: boolean): {
    ok: boolean;
    isCrit: boolean;
    combo: number;
    tokensGained: number;
    gemsGained: number;
    forksGained: number;
  } {
    if (this.diceCount <= 0) {
      return { ok: false, isCrit: false, combo: this.goblinCombo, tokensGained: 0, gemsGained: 0, forksGained: 0 };
    }
    this.diceCount -= 1;
    this.goblinCombo += 1;
    this.goblinKills += 1;
    const isCrit =
      fixedCrit !== undefined ? fixedCrit : this.goblinCombo % 5 === 0 || Math.random() < 0.25;
    const mult = isCrit ? 2 : 1;
    const tokensGained = (24 + (this.goblinKills % 3) * 4) * mult;
    const gemsGained = isCrit ? 160 : 40;
    const forksGained = isCrit ? 25 : 10;
    if (isCrit) this.goblinCombo = 0;
    this.eventTokens += tokensGained;
    this.eventPassScore += tokensGained;
    return {
      ok: true,
      isCrit,
      combo: this.goblinCombo,
      tokensGained,
      gemsGained,
      forksGained,
    };
  }

  /** 龙族庆典：消耗 1 行动点培育龙蛋，满 100% 孵化大奖并掉落神话碎片 */
  public nurtureDragonEgg(fixedResonance?: boolean): {
    ok: boolean;
    resonance: boolean;
    hatched: boolean;
    progress: number;
    tokensGained: number;
    gemsGained: number;
    traitGained: number;
    mythicShardsGained: number;
  } {
    if (this.diceCount <= 0) {
      return {
        ok: false,
        resonance: false,
        hatched: false,
        progress: this.dragonEggProgress,
        tokensGained: 0,
        gemsGained: 0,
        traitGained: 0,
        mythicShardsGained: 0,
      };
    }
    this.diceCount -= 1;
    const resonance = fixedResonance !== undefined ? fixedResonance : Math.random() < 0.25;
    const step = resonance ? 50 : 25;
    this.dragonEggProgress += step;

    let hatched = false;
    let tokensGained = resonance ? 30 : 20;
    let gemsGained = 0;
    const traitGained = resonance ? 30 : 15;
    let mythicShardsGained = 0;

    if (this.dragonEggProgress >= 100) {
      hatched = true;
      this.dragonEggProgress -= 100;
      this.dragonHatchedCount += 1;
      tokensGained += 65;
      gemsGained = 140;
      mythicShardsGained = 1;
      this.mythicShards += mythicShardsGained;
    }

    this.eventTokens += tokensGained;
    this.eventPassScore += tokensGained;
    return {
      ok: true,
      resonance,
      hatched,
      progress: this.dragonEggProgress,
      tokensGained,
      gemsGained,
      traitGained,
      mythicShardsGained,
    };
  }
}
