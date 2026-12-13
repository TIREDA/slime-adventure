import {
  AchievementChainView,
  AchievementSaveData,
  AchievementSummaryView,
  AchievementSystem,
  DerivedMetrics,
  HonorRankView,
  NewlyUnlockedAchievement,
  SingleAchievementView,
  TitleView,
  formatRewardSummary,
  isRewardEmpty,
} from './AchievementSystem';
import { AchievementReward } from '../data/achievements';
import { AD_DAILY_GEM_TIERS, AdAdapter, AdPlacementId, AdSystem, MockAdAdapter } from './AdSystem';
import { LeaderboardId, LeaderboardSystem } from './LeaderboardSystem';
import {
  BattleAnalytics,
  BattleAnalyticsSnapshot,
  DamageBucket,
  MultiplierDiagnosticItem,
  diagnoseMultipliers,
} from './BattleAnalytics';
import { BigNumber } from './BigNumber';
import {
  CollectionSystem,
  CombatBonuses,
  EnhanceSummary,
  GachaPullResult,
  SummonBatchSummary,
  getScaledBonus,
  resolveAnimationTier,
} from './CollectionSystem';
import { EndgameSystem, RELIC_CATALOG, RelicSlotId, TRAIT_PRESET2_UNLOCK_GEMS, getRelicEvolutionMeta } from './EndgameSystem';
import { EventBus } from './EventBus';
import {
  BuyMode,
  ComputedStats,
  STAT_DEFINITIONS,
  StatKey,
  StatLevels,
  calculatePurchasePlan,
  computeHeroStats,
  createInitialStatLevels,
  isStatUnlocked,
} from './GrowthSystem';
import { BuildLoadout, LoadoutSystem } from './LoadoutSystem';
import { MetaProgressSystem } from './MetaProgressSystem';
import { ActiveQuestView, QuestSystem } from './QuestSystem';
import {
  AnySaveData,
  OfflineRewardInfo,
  SaveDataV1,
  SaveDataV2,
  SaveDataV3,
  SaveDataV4,
  SaveDataV5,
  SaveDataV6,
  ShopSaveData,
  SummonMetaSaveData,
  parseSaveData,
} from './SaveProtocol';
import {
  ALL_EQUIPS,
  COMPANION_CATALOG,
  CompanionId,
  CompanionPersonalityId,
  MAX_COMPANION_SLOTS,
  MAX_SKILL_SLOTS,
  PoolType,
  ProjectileTemplate,
  RARITY_MAP,
  SKILL_CATALOG,
  SkillId,
  WEAPON_CATALOG,
  getCompanionEvolutionStage,
} from '../data/catalog';
import { BlessingId, DUNGEON_CATALOG, DungeonId } from '../data/dungeons';
import { FRAGMENTS_REQUIRED, MECH_PASS_STAGE, ASSIST_INTERVAL, ASSIST_POWER, SLIME_CATALOG, SlimeId, SlimeDef } from '../data/slimes';
import { MockPaymentAdapter, PaymentAdapter, PaymentResult, ShopSystem } from './ShopSystem';
import { SummonSystem } from './SummonSystem';
import {
  EVENT_SHOP_CATALOG,
  EventScheduler,
  getDailyTrialInfo,
  getTowerBossRule,
  getUtc8Weekday,
} from './EventScheduler';
import { isFeatureUnlocked, FeatureUnlockRule, getNewlyUnlockedFeatures } from './UnlockSystem';
import { ShopReward } from '../data/shop';
import { BOSS_TIME_LIMIT_SEC, WAVES_PER_STAGE, getMonsterStats, getStageMeta } from '../data/stages';

export type BattlePhase = 'MARCHING' | 'FIGHTING' | 'BOSS_FIGHT' | 'DUNGEON_FIGHT';
export type { CompanionId, DungeonId, SkillId, SlimeId };
export type {
  AchievementChainView,
  AchievementSaveData,
  AchievementSummaryView,
  AnySaveData,
  HonorRankView,
  NewlyUnlockedAchievement,
  OfflineRewardInfo,
  SaveDataV1,
  SaveDataV2,
  SaveDataV3,
  SaveDataV4,
  SaveDataV5,
  SaveDataV6,
  ShopSaveData,
  SingleAchievementView,
  SummonMetaSaveData,
  TitleView,
};

export interface SixMultiplierBreakdown {
  m1_baseAtk: BigNumber;
  m2_equipAndCatalog: number;
  m3_slimeLegion: number;
  m4_endgameBuild: number;
  m5_bossMult: number;
  m6_tempBuff: number;
}

export interface ActiveSkillRuntime {
  id: SkillId;
  name: string;
  icon: string;
  cooldown: number;
  remaining: number;
  damageMultiplier: number;
  accentColor: string;
}

export interface CompanionRuntime {
  id: CompanionId;
  name: string;
  personality: CompanionPersonalityId;
  offsetX: number;
  offsetY: number;
  attackInterval: number;
  attackTimer: number;
  damageMultiplier: number;
  projectileColor: number;
  bodyColor: number;
  spriteAsset?: string;
}

export type MonsterVariant = 'normal' | 'elite' | 'golden';
export type MonsterSpecies = 'goblin' | 'magma' | 'shadow' | 'frost';

export interface MonsterEntity {
  id: number;
  isBoss: boolean;
  variant: MonsterVariant;
  species: MonsterSpecies;
  scaleFactor: number;
  moveSpeedMult: number;
  name: string;
  color: number;
  x: number;
  y: number;
  hp: BigNumber;
  maxHp: BigNumber;
  atk: BigNumber;
  goldDrop: BigNumber;
  gemDrop: number;
  attackCooldown: number;
  attackAnimTimer: number;
  hitFlashTimer: number;
  knockbackOffset: number;
  slowTimer: number;
  poison?: { remaining: number; timer: number; damage: BigNumber };
  burnTimer?: number;
  shockTimer?: number;
  armorBreakTimer?: number;
  armorBreakBonus?: number;
  executedByChalice?: boolean;
  isMoving: boolean;
  alive: boolean;
}

export interface ProjectileEntity {
  id: number;
  source: 'hero' | CompanionId | 'barrage';
  x: number;
  y: number;
  targetId: number;
  speed: number;
  color: number;
  damage: BigNumber;
  isCrit: boolean;
  template?: ProjectileTemplate;
}

export interface DungeonResultModalInfo {
  dungeonId: DungeonId;
  dungeonName: string;
  level: number;
  victory: boolean;
  gemsGained: number;
  goldGained: BigNumber;
  fragmentReward?: string;
  crystalsGained: number;
  forksGained: number;
  reforgeStonesGained?: number;
  traitPointsGained?: number;
  companionTicketsGained?: number;
  bonusPulls: GachaPullResult[];
}

export interface BattleEvents {
  damageDealt: {
    targetId: number;
    x: number;
    y: number;
    damage: BigNumber;
    isCrit: boolean;
    source: 'hero' | CompanionId | SkillId | 'slime_ult';
  };
  monsterKilled: {
    id: number;
    x: number;
    y: number;
    isBoss: boolean;
    goldDrop: BigNumber;
    gemDrop: number;
  };
  monsterAttacked: {
    id: number;
    x: number;
    y: number;
    isBoss: boolean;
  };
  heroAttacked: {
    isCrit: boolean;
    projectileTemplate?: ProjectileTemplate;
    isDoubleShot?: boolean;
  };
  companionAttacked: {
    id: CompanionId;
  };
  heroDamaged: {
    amount: BigNumber;
  };
  skillCast: {
    skillId: SkillId;
    targets: Array<{ id: number; x: number; y: number }>;
  };
  slimeUltimate: {
    assistSlot?: number;
    slimeId: SlimeId;
    skillName: string;
    color: number;
    targets: Array<{ id: number; x: number; y: number }>;
  };
  relicProc: {
    kind:
      | 'coin_volley'
      | 'companion_lightning'
      | 'skill_echo'
      | 'counter_wave'
      | 'element_resonance'
      | 'legion_ult'
      | 'boss_execute';
    label: string;
    targets: Array<{ id: number; x: number; y: number }>;
  };
  randomEncounter: {
    kind: 'sky_thunder' | 'airdrop' | 'fever';
    title: string;
    targets: Array<{ id: number; x: number; y: number }>;
  };
  bossWarning: {
    bossName: string;
    stageLabel: string;
  };
  stageCleared: {
    stageLabel: string;
    gemReward: number;
  };
  bossFailed: {
    reason: 'TIMEOUT' | 'DEFEATED';
  };
  statUpgraded: {
    key: StatKey;
    newLevel: number;
    levelsGained: number;
  };
  featureUnlocked: {
    features: FeatureUnlockRule[];
  };
  achievementUnlocked: {
    items: NewlyUnlockedAchievement[];
  };
  summonCompleted: SummonBatchSummary;
  [key: string]: unknown;
}

export interface BattleSnapshot {
  stageIndex: number;
  maxStageReached: number;
  stageLabel: string;
  themeName: string;
  phase: BattlePhase;
  waveIndex: number;
  wavesPerStage: number;
  isLooping: boolean;
  bossTimer: number;
  bossTimeLimit: number;
  gold: BigNumber;
  gems: number;
  crystals: number;
  forks: number;
  heroHp: BigNumber;
  heroMaxHp: BigNumber;
  rageActive: boolean;
  activeSlimeId: SlimeId;
  stats: ComputedStats;
  bonuses: CombatBonuses;
  statLevels: StatLevels;
  speedMultiplier: 1 | 2;
  autoSkill: boolean;
  autoRetryBoss: boolean;
  skills: ActiveSkillRuntime[];
  quest: ActiveQuestView;
  achievementSummary: AchievementSummaryView;
  pendingOfflineReward: OfflineRewardInfo | null;
  activeDungeon: { id: DungeonId; name: string; level: number; wave: number; totalWaves: number; timer: number; timeLimit: number } | null;
  lastDungeonResult: DungeonResultModalInfo | null;
  activeBoss: { name: string; hp: BigNumber; maxHp: BigNumber } | null;
}

export const HERO_X = 108;
export const GROUND_Y = 305;
const MELEE_STOP_X = HERO_X + 74;
const ATTACK_RANGE_MAX_X = 485;
const MARCH_DURATION_SEC = 0.7;

const COMPANION_OFFSETS: Array<{ x: number; y: number }> = [
  { x: -56, y: -56 },
  { x: -12, y: -82 },
  { x: -82, y: -14 },
  { x: -46, y: -96 },
  { x: -78, y: -80 },
];

export class BattleEngine {
  public readonly events = new EventBus<BattleEvents>();
  public readonly collection: CollectionSystem;
  public readonly quests: QuestSystem;
  public readonly meta: MetaProgressSystem;
  public readonly endgame: EndgameSystem;
  public readonly shop: ShopSystem;
  public readonly summon: SummonSystem;
  public readonly eventScheduler: EventScheduler;
  public readonly achievements: AchievementSystem;
  public readonly analytics: BattleAnalytics = new BattleAnalytics();
  public readonly loadouts: LoadoutSystem;
  public readonly ads: AdSystem;
  public readonly leaderboard: LeaderboardSystem;

  public stageIndex = 1;
  public maxStageReached = 1;
  public waveIndex = 1;
  public phase: BattlePhase = 'MARCHING';
  public isLooping = false;
  public bossTimer = BOSS_TIME_LIMIT_SEC;
  public speedMultiplier: 1 | 2 = 1;
  public autoSkill = true;
  public autoRetryBoss = false;
  private autoRetryTimer = 0;
  public rageTimer = 0;
  public feverTimer = 0;
  private wavesSinceEncounter = 0;

  public gold: BigNumber = BigNumber.ZERO;
  public gems = 200;
  public statLevels: StatLevels = createInitialStatLevels();
  public bonuses: CombatBonuses;
  public stats: ComputedStats;
  public heroHp: BigNumber;
  public pendingOfflineReward: OfflineRewardInfo | null = null;
  public lastDungeonResult: DungeonResultModalInfo | null = null;

  public activeDungeon: {
    id: DungeonId;
    name: string;
    level: number;
    wave: number;
    totalWaves: number;
    timer: number;
    timeLimit: number;
    damageDealtTotal: BigNumber;
  } | null = null;

  public activeSkills: ActiveSkillRuntime[] = [];
  public companions: CompanionRuntime[] = [];
  public monsters: MonsterEntity[] = [];
  public projectiles: ProjectileEntity[] = [];
  public scrollDistance = 0;

  private nextEntityId = 1;
  private marchTimer = MARCH_DURATION_SEC;
  private heroAttackTimer = 0;
  private assistTimers = [ASSIST_INTERVAL, ASSIST_INTERVAL];
  private slimeUltTimer = 3.0;
  private heroRegenAccum = 0;
  private heroAttackCount = 0;
  private companionAttackCount = 0;
  private waveGemsStolen = 0;
  private unyieldingUsedThisWave = false;
  private invincibleTimer = 0;
  private necklaceCounterCooldown = 0;
  private bookResonanceCooldown = 0;
  private raceUltTimer = 15;

  constructor(initialSave?: AnySaveData | null) {
    const parsed = parseSaveData(initialSave);
    if (parsed) {
      this.stageIndex = parsed.stageIndex;
      this.maxStageReached = parsed.maxStageReached;
      this.isLooping = parsed.isLooping;
      this.gold = parsed.gold;
      this.gems = parsed.gems;
      this.statLevels = parsed.statLevels;
      this.collection = new CollectionSystem(parsed.collection);
      this.quests = new QuestSystem(parsed.quests);
      this.meta = new MetaProgressSystem(parsed.meta);
      this.endgame = new EndgameSystem(parsed.endgame);
      this.shop = new ShopSystem(parsed.shop);
      this.summon = new SummonSystem(parsed.summon);
      this.eventScheduler = new EventScheduler(parsed.events);
      this.achievements = new AchievementSystem(parsed.achievements);
      this.loadouts = new LoadoutSystem(parsed.loadouts);
      this.ads = new AdSystem(parsed.ads, this.shop.getCurrentDayKey());
      this.leaderboard = new LeaderboardSystem(parsed.leaderboard);
      this.autoRetryBoss = Boolean(parsed.idleOptions?.autoRetryBoss);
      this.pendingOfflineReward = parsed.offlineReward;
    } else {
      this.collection = new CollectionSystem(null);
      this.quests = new QuestSystem(null);
      this.meta = new MetaProgressSystem(null);
      this.endgame = new EndgameSystem(null);
      this.shop = new ShopSystem(null);
      this.summon = new SummonSystem(null);
      this.eventScheduler = new EventScheduler(null);
      this.achievements = new AchievementSystem(null);
      this.loadouts = new LoadoutSystem(null);
      this.ads = new AdSystem(null, this.shop.getCurrentDayKey());
      this.leaderboard = new LeaderboardSystem(null);
    }

    this.eventScheduler.syncClock();

    for (const slot of [0, 1] as const) {
      if (!this.canAssist(slot)) this.meta.assists[slot] = null;
    }
    this.grantLegionRewards();
    this.bonuses = this.collection.getCombatBonuses();
    this.stats = this.calculateFinalStats();
    this.heroHp = this.stats.maxHp;
    this.syncEquippedLoadout();
    // 监听遗物/元素连携触发以累计成就计数（免侵入全部触发点）
    this.events.on('relicProc', () => {
      this.achievements.increment('synergyProcs', 1);
    });
    this.events.on('bossWarning', ({ bossName }) => {
      this.analytics.startBossFight(bossName);
    });
    this.events.on('stageCleared', () => {
      this.analytics.finishBossFight();
      this.shop.recordBossOutcome(this.stageIndex, true);
    });
    this.events.on('bossFailed', () => {
      this.analytics.finishBossFight();
      this.shop.recordBossOutcome(this.stageIndex, false);
    });
    // 老存档静默追溯点亮已达成成就，不弹刷屏提示
    this.syncAchievements(true);
    this.startMarch(false);
  }

  public exportSave(): SaveDataV6 {
    return {
      version: 6,
      savedAt: Date.now(),
      stageIndex: this.stageIndex,
      maxStageReached: this.maxStageReached,
      isLooping: this.isLooping,
      gold: this.gold.toJSON(),
      gems: this.gems,
      statLevels: { ...this.statLevels },
      collection: this.collection.exportSave(),
      quests: this.quests.exportSave(),
      meta: this.meta.exportSave(),
      endgame: this.endgame.exportSave(),
      shop: this.shop.exportSave(),
      summon: this.summon.exportSave(),
      events: this.eventScheduler.exportSave(),
      achievements: this.achievements.exportSave(),
      loadouts: this.loadouts.exportSave(),
      idleOptions: { autoRetryBoss: this.autoRetryBoss },
      ads: this.ads.exportSave(),
      leaderboard: this.leaderboard.exportSave(),
    };
  }

  public toggleAutoRetryBoss(): boolean {
    this.autoRetryBoss = !this.autoRetryBoss;
    this.autoRetryTimer = 0;
    return this.autoRetryBoss;
  }

  public getAnalyticsReport(): {
    analytics: BattleAnalyticsSnapshot;
    diagnosis: { items: MultiplierDiagnosticItem[]; weakest: MultiplierDiagnosticItem };
  } {
    const breakdown = this.getMultiplierBreakdown();
    return {
      analytics: this.analytics.getSnapshot(),
      diagnosis: diagnoseMultipliers({
        ...breakdown,
        maxStageReached: this.maxStageReached,
      }),
    };
  }

  public saveBuildLoadout(index: 0 | 1 | 2, name?: string): { ok: boolean; msg: string; loadout?: BuildLoadout } {
    if (!this.loadouts.isSlotUnlocked(index, this.maxStageReached)) {
      return { ok: false, msg: this.loadouts.getUnlockHint(index) };
    }
    const loadout = this.loadouts.saveSlot(
      index,
      {
        weaponId: this.collection.equippedWeaponId,
        armorId: this.collection.equippedArmorId,
        skillIds: [...this.collection.equippedSkills],
        companionIds: [...this.collection.equippedCompanions],
        activeSlimeId: this.meta.activeSlimeId,
        assists: [this.meta.assists[0], this.meta.assists[1]],
        relicIds: { ...this.endgame.equippedRelics },
        traitPresetIndex: this.endgame.activeTraitPreset,
      },
      name
    );
    return { ok: true, msg: `已保存当前配装至「${loadout.name}」`, loadout };
  }

  public applyBuildLoadout(index: 0 | 1 | 2): { ok: boolean; msg: string } {
    if (!this.loadouts.isSlotUnlocked(index, this.maxStageReached)) {
      return { ok: false, msg: this.loadouts.getUnlockHint(index) };
    }
    const preset = this.loadouts.slots[index];
    if (!preset) {
      return { ok: false, msg: '该方案尚未保存配装，请先点击「保存」' };
    }

    // 1. 武器与防具（仅装配已拥有且类型匹配的项）
    if (preset.weaponId) {
      const def = ALL_EQUIPS.find((e) => e.id === preset.weaponId && e.category === 'weapon');
      if (def && this.collection.getItemState(def.id).unlocked) {
        this.collection.equippedWeaponId = def.id;
      }
    }
    if (preset.armorId) {
      const def = ALL_EQUIPS.find((e) => e.id === preset.armorId && e.category === 'armor');
      if (def && this.collection.getItemState(def.id).unlocked) {
        this.collection.equippedArmorId = def.id;
      }
    }

    // 2. 技能与同伴（去重、限槽位、仅装配已解锁项）
    const validSkills: SkillId[] = [];
    for (const id of preset.skillIds) {
      if (
        validSkills.length < MAX_SKILL_SLOTS &&
        !validSkills.includes(id) &&
        SKILL_CATALOG.some((s) => s.id === id) &&
        this.collection.getItemState(id).unlocked
      ) {
        validSkills.push(id);
      }
    }
    if (validSkills.length > 0) {
      this.collection.equippedSkills = validSkills;
    }

    const validComps: CompanionId[] = [];
    for (const id of preset.companionIds) {
      if (
        validComps.length < MAX_COMPANION_SLOTS &&
        !validComps.includes(id) &&
        COMPANION_CATALOG.some((c) => c.id === id) &&
        this.collection.getItemState(id).unlocked
      ) {
        validComps.push(id);
      }
    }
    this.collection.equippedCompanions = validComps;

    // 3. 主战与助战史莱姆
    if (this.meta.slimes[preset.activeSlimeId]?.unlocked) {
      this.meta.activeSlimeId = preset.activeSlimeId;
    }
    const nextAssists: [SlimeId | null, SlimeId | null] = [null, null];
    for (const slot of [0, 1] as const) {
      const aid = preset.assists[slot];
      if (
        aid &&
        this.canAssist(slot) &&
        this.meta.slimes[aid]?.unlocked &&
        aid !== this.meta.activeSlimeId &&
        !nextAssists.includes(aid)
      ) {
        nextAssists[slot] = aid;
      }
    }
    this.meta.assists = nextAssists;

    // 4. 遗物（仅装配已拥有且槽位匹配的遗物）
    const nextRelics: Partial<Record<RelicSlotId, string>> = {};
    for (const [slotKey, relicId] of Object.entries(preset.relicIds)) {
      if (!relicId) continue;
      const def = RELIC_CATALOG.find((r) => r.id === relicId && r.slot === slotKey);
      if (def && (this.endgame.relicLevels[relicId] ?? 0) > 0) {
        nextRelics[def.slot] = relicId;
      }
    }
    this.endgame.equippedRelics = nextRelics;

    // 5. 特性预设
    if (preset.traitPresetIndex === 1 && this.endgame.isTraitPreset2Unlocked(this.maxStageReached)) {
      this.endgame.activeTraitPreset = 1;
    } else {
      this.endgame.activeTraitPreset = 0;
    }

    this.loadouts.activeIndex = index;
    this.recomputeStats(false);
    this.syncEquippedLoadout();
    return { ok: true, msg: `已切换至「${preset.name}」` };
  }

  private applyShopRewards(rewards: ShopReward[]): string[] {
    const notes: string[] = [];
    let needRecompute = false;
    let needSyncLoadout = false;

    for (const r of rewards) {
      if (r.type === 'currency') {
        switch (r.currency) {
          case 'gems':
            this.gems += r.amount;
            notes.push(`钻石 +${r.amount}`);
            break;
          case 'crystals':
            this.meta.crystals += r.amount;
            notes.push(`经验水晶 +${r.amount}`);
            break;
          case 'forks':
            this.meta.forks += r.amount;
            notes.push(`遗物叉子 +${r.amount}`);
            break;
          case 'ore':
            this.endgame.ore += r.amount;
            notes.push(`蓝矿石 +${r.amount}`);
            break;
          case 'traitPoints':
            this.endgame.traitPoints += r.amount;
            notes.push(`特性点 +${r.amount}`);
            break;
          case 'dungeonKeys':
            for (const d of DUNGEON_CATALOG) {
              this.meta.dungeons[d.id].keys += r.amount;
            }
            notes.push(`全副本钥匙 +${r.amount}`);
            break;
          case 'reforgeStones':
            this.collection.reforgeStones += r.amount;
            notes.push(`重铸石 +${r.amount}`);
            break;
          case 'dice':
            this.eventScheduler.diceCount += r.amount;
            notes.push(`活动行动点 +${r.amount}`);
            break;
          case 'eventTokens':
            this.eventScheduler.eventTokens += r.amount;
            notes.push(`活动代币 +${r.amount}`);
            break;
        }
      } else if (r.type === 'collection_item') {
        this.collection.grantItem(r.itemId, r.amount);
        needRecompute = true;
        needSyncLoadout = true;
        notes.push(`图鉴物品 ×${r.amount}`);
      } else if (r.type === 'slime') {
        const st = this.meta.slimes[r.slimeId];
        const def = SLIME_CATALOG.find((s) => s.id === r.slimeId);
        if (st && !st.unlocked) {
          st.unlocked = true;
          this.meta.equipSlime(r.slimeId);
          needRecompute = true;
          notes.push(`解锁并出战【${def?.name ?? r.slimeId}】`);
        } else {
          this.meta.crystals += r.duplicateCrystals;
          notes.push(`重复史莱姆折算水晶 +${r.duplicateCrystals}`);
        }
      } else if (r.type === 'privilege') {
        if (r.privilege === 'permanentBlessings') {
          needRecompute = true;
          notes.push('三大祝福永久常驻生效');
        } else if (r.privilege === 'offlineCap12h') {
          notes.push('离线挂机上限升至 12 小时');
        } else if (r.privilege === 'extraDailyKey') {
          for (const d of DUNGEON_CATALOG) {
            this.meta.dungeons[d.id].keys += 1;
          }
          notes.push('每日副本钥匙上限 +1');
        } else if (r.privilege === 'adFree') {
          notes.push('全游戏免广告直领已激活');
        }
      } else if (r.type === 'perm_stat_badge') {
        needRecompute = true;
        notes.push('永久战力徽章已激活');
      } else if (r.type === 'monthly_card') {
        notes.push(`月卡有效期 +${r.days} 天`);
      } else if (r.type === 'stage_pass_unlock') {
        notes.push(`推关战令 S${r.tier ?? 1} 进阶轨已解锁`);
      } else if (r.type === 'event_pass_unlock') {
        notes.push('当期 14 天活动战令进阶轨已解锁');
      }
    }

    if (this.grantLegionRewards() || needRecompute) this.recomputeStats();
    if (needSyncLoadout) this.syncEquippedLoadout();
    return notes;
  }

  public async checkoutShopProduct(
    productId: string,
    adapter: PaymentAdapter = new MockPaymentAdapter('paid')
  ): Promise<{ ok: boolean; payment?: PaymentResult; msg: string }> {
    const shopCtx = {
      currentBiweek: this.eventScheduler.getCurrentBiweekIndex(),
      maxStageReached: this.maxStageReached,
    };
    const order = this.shop.createOrder(productId, Date.now(), shopCtx);
    if (!order) {
      const check = this.shop.canPurchase(productId, shopCtx);
      return { ok: false, msg: check.reason ?? '无法购买该商品' };
    }
    const payment = await adapter.requestPayment(order);
    if (payment.status !== 'paid') {
      return { ok: false, payment, msg: payment.reason ?? '支付未完成' };
    }
    const fulfilled = this.fulfillShopPurchase(productId);
    return { ok: fulfilled.ok, payment, msg: fulfilled.msg };
  }

  public fulfillShopPurchase(productId: string): { ok: boolean; msg: string } {
    const res = this.shop.fulfillOrder(productId, {
      currentBiweek: this.eventScheduler.getCurrentBiweekIndex(),
      maxStageReached: this.maxStageReached,
    });
    if (!res.ok) return { ok: false, msg: res.reason ?? '发货失败' };
    const notes = this.applyShopRewards(res.rewards);
    const doubleTag = res.triggeredFirstDouble ? '（含首充双倍）' : '';
    return { ok: true, msg: `购买成功${doubleTag}：${notes.join('，')}` };
  }

  public claimMonthlyCardDaily(): { ok: boolean; msg: string } {
    const res = this.shop.claimMonthlyCardDaily();
    if (!res.ok) return { ok: false, msg: res.reason ?? '无法领取' };
    this.gems += res.gems;
    return { ok: true, msg: `领取月卡每日钻石 +${res.gems}（剩余 ${this.shop.monthlyCardDaysLeft} 天）` };
  }

  public claimStagePassMilestone(stageIndex: number, track: 'free' | 'premium'): { ok: boolean; msg: string } {
    const res = this.shop.claimStagePass(stageIndex, track, this.maxStageReached);
    if (!res.ok) return { ok: false, msg: res.reason ?? '无法领取' };
    const notes = this.applyShopRewards(res.rewards);
    return { ok: true, msg: `战令奖励已到账：${notes.join('，')}` };
  }

  public refillDungeonKeys(): void {
    this.meta.refillAllDungeonKeys(this.shop.getExtraDailyDungeonKeys());
  }

  public simulateNextDay(): string {
    const nextDay = this.shop.advanceTestDay();
    this.ads.syncDay(nextDay);
    this.refillDungeonKeys();
    return `已模拟跨天至 ${nextDay}，月卡、激励视频次数与每日副本钥匙已刷新！`;
  }

  public claimEventPassMilestone(tierIndex: number, track: 'free' | 'premium'): { ok: boolean; msg: string } {
    this.eventScheduler.syncClock();
    const biweek = this.eventScheduler.getCurrentBiweekIndex();
    const res = this.shop.claimEventPass(tierIndex, track, this.eventScheduler.eventPassScore, biweek);
    if (!res.ok) return { ok: false, msg: res.reason ?? '无法领取' };
    const notes = this.applyShopRewards(res.rewards);
    return { ok: true, msg: `活动战令奖励已到账：${notes.join('，')}` };
  }

  public claimTowerSeasonMilestone(index: number): { ok: boolean; msg: string } {
    const ms = this.eventScheduler.claimTowerSeasonMilestone(index);
    if (!ms) return { ok: false, msg: '未达成赛季爬塔层数或已领取' };
    this.gems += ms.gems;
    this.collection.reforgeStones += ms.reforgeStones;
    this.endgame.traitPoints += ms.traitPoints;
    this.meta.forks += ms.forks;
    return {
      ok: true,
      msg: `魔塔赛季奖：钻石 +${ms.gems}、重铸石 +${ms.reforgeStones}、洗练点 +${ms.traitPoints}、叉子 +${ms.forks}`,
    };
  }

  /**
   * 统一激励视频发奖入口（持有永恒祝福特权卡时自动免广直领）
   */
  public async claimAdPlacement(
    placement: AdPlacementId,
    options?: { dungeonId?: DungeonId; pool?: PoolType; offlineGoldBonus?: BigNumber },
    adapter: AdAdapter = new MockAdAdapter('completed')
  ): Promise<{ ok: boolean; bypassedAd: boolean; msg: string }> {
    const dayKey = this.shop.getCurrentDayKey();
    const res = await this.ads.consumePlacement(placement, dayKey, this.shop.isAdFree(), adapter);
    if (!res.ok) return { ok: false, bypassedAd: false, msg: res.reason ?? '领取失败' };

    const tag = res.bypassedAd ? '【免广直领】' : '【激励视频】';
    if (placement === 'blessing_refill') {
      this.activateBlessing('atk');
      this.activateBlessing('gold');
      this.activateBlessing('aspd');
      return { ok: true, bypassedAd: res.bypassedAd, msg: `${tag}三大祝福已全部续满 30 分钟` };
    }
    if (placement === 'offline_double') {
      const bonus = options?.offlineGoldBonus ?? this.pendingOfflineReward?.gold ?? getMonsterStats(this.stageIndex, false).goldDrop.mul(40);
      this.gold = this.gold.add(bonus);
      return { ok: true, bypassedAd: res.bypassedAd, msg: `${tag}离线收益翻倍补发金币 +${bonus.format()}` };
    }
    if (placement === 'dungeon_extra_key') {
      const targetId = options?.dungeonId ?? 'boss_rush';
      this.meta.dungeons[targetId].keys += 1;
      const def = DUNGEON_CATALOG.find((d) => d.id === targetId);
      return { ok: true, bypassedAd: res.bypassedAd, msg: `${tag}「${def?.name ?? targetId}」钥匙 +1` };
    }
    if (placement === 'summon_free_pull') {
      const pool = options?.pool ?? 'equip';
      this.summon.addTickets(pool, 1);
      const summary = this.pullGachaDetailed(pool, 1);
      const name = summary?.items[0]?.name ?? '随机图鉴';
      return { ok: true, bypassedAd: res.bypassedAd, msg: `${tag}免费单抽获得【${name}】` };
    }
    const gemAmount = AD_DAILY_GEM_TIERS[Math.min(res.usedIndex, AD_DAILY_GEM_TIERS.length - 1)] ?? 100;
    this.gems += gemAmount;
    return { ok: true, bypassedAd: res.bypassedAd, msg: `${tag}免费钻石补给 +${gemAmount}` };
  }

  private getLeaderboardContext(boardId: LeaderboardId): { periodId: number; score: number } {
    this.eventScheduler.syncClock();
    if (boardId === 'world_boss') {
      return {
        periodId: this.eventScheduler.getCurrentWeekIndex(),
        score: this.eventScheduler.getActiveWeeklyEvent().type === 'world_boss'
          ? this.eventScheduler.weeklyScore
          : Math.max(0, 3 - this.eventScheduler.worldBossAttemptsToday),
      };
    }
    if (boardId === 'biweekly_event') {
      return {
        periodId: this.eventScheduler.getCurrentBiweekIndex(),
        score: this.eventScheduler.eventPassScore,
      };
    }
    return {
      periodId: this.eventScheduler.getCurrentBiweekIndex(),
      score: Math.max(0, this.eventScheduler.towerFloor - 1),
    };
  }

  public getLeaderboardView(boardId: LeaderboardId) {
    const ctx = this.getLeaderboardContext(boardId);
    return this.leaderboard.getBoardView(boardId, ctx.periodId, this.meta.activeSlimeId, ctx.score);
  }

  public claimLeaderboardReward(boardId: LeaderboardId): { ok: boolean; msg: string } {
    const ctx = this.getLeaderboardContext(boardId);
    const res = this.leaderboard.claimPeriodReward(boardId, ctx.periodId, this.meta.activeSlimeId, ctx.score);
    if (!res.ok || !res.reward) return { ok: false, msg: res.reason ?? '无法领取' };
    this.gems += res.reward.gems;
    this.collection.reforgeStones += res.reward.reforgeStones;
    this.endgame.traitPoints += res.reward.traitPoints;
    const titleNote = res.reward.titleName ? `、称号【${res.reward.titleName}】` : '';
    const promoNote = res.promotedTo ? `（晋级至 ${res.promotedTo} 组）` : '';
    return {
      ok: true,
      msg: `榜单第 ${res.rank} 名结算：钻石 +${res.reward.gems}、重铸石 +${res.reward.reforgeStones}、洗练点 +${res.reward.traitPoints}${titleNote}${promoNote}`,
    };
  }

  public unlockOrUpgradeRelic(id: string): { ok: boolean; msg: string } {
    const res = this.endgame.unlockOrUpgradeRelic(id, this.meta.forks);
    if (!res.ok) return { ok: false, msg: res.msg };
    this.meta.forks -= res.spent;
    this.eventScheduler.recordWeeklyProgress('forge_reroll', 1);
    this.recomputeStats();
    return { ok: true, msg: res.msg };
  }

  public equipRelic(id: string): boolean {
    if (!this.endgame.equipRelic(id)) return false;
    this.recomputeStats();
    return true;
  }

  public rerollTraits(forceConfirm = false): { ok: boolean; msg: string; needConfirm?: boolean } {
    const res = this.endgame.rerollTraits(forceConfirm);
    if (res.ok) {
      this.eventScheduler.recordWeeklyProgress('forge_reroll', 1);
      this.achievements.increment('traitRerolls', 1);
      this.recomputeStats();
    }
    return res;
  }

  public switchTraitPreset(index: 0 | 1): { ok: boolean; msg: string } {
    const res = this.endgame.switchTraitPreset(index, this.maxStageReached);
    if (res.ok) this.recomputeStats();
    return res;
  }

  public unlockTraitPreset2WithGems(): { ok: boolean; msg: string } {
    if (this.endgame.isTraitPreset2Unlocked(this.maxStageReached)) {
      this.endgame.unlockTraitPreset2();
      return { ok: true, msg: '方案 2 已解锁' };
    }
    if (this.gems < TRAIT_PRESET2_UNLOCK_GEMS) {
      return { ok: false, msg: `需要 ${TRAIT_PRESET2_UNLOCK_GEMS} 钻石解锁特性方案 2` };
    }
    this.gems -= TRAIT_PRESET2_UNLOCK_GEMS;
    this.endgame.unlockTraitPreset2();
    return { ok: true, msg: '成功解锁特性方案 2！' };
  }

  public resolveEquipPendingAffixes(itemId: string, accept: boolean): boolean {
    const ok = this.collection.resolvePendingAffixes(itemId, accept);
    if (ok) this.recomputeStats();
    return ok;
  }

  public reforgeEquipAffixes(
    itemId: string,
    lockedIndices: number[] = []
  ): { ok: boolean; msg: string; cost: number } {
    const res = this.collection.reforgeEquipAffixes(itemId, lockedIndices);
    if (res.ok) {
      this.achievements.increment('reforgeCount', 1);
      this.recomputeStats();
    }
    return res;
  }

  public extractEquipAffixes(
    fromId: string,
    toId: string
  ): { ok: boolean; msg: string; cost: number } {
    const res = this.collection.extractEquipAffixes(fromId, toId);
    if (res.ok) this.recomputeStats();
    return res;
  }

  public digMineCell(row: number, col: number, tool: 'pickaxe' | 'bomb' | 'drill'): { ok: boolean; msg: string } {
    const res = this.endgame.digCell(row, col, tool);
    if (!res.ok) return { ok: false, msg: res.msg };
    this.gems += res.gems;
    this.meta.crystals += res.crystals;
    this.meta.forks += res.forks;
    this.eventScheduler.recordWeeklyProgress('mine_gold_rush', 1);
    if (this.grantLegionRewards()) this.recomputeStats();
    this.syncAchievements();
    return { ok: true, msg: res.msg };
  }

  public upgradeResearch(id: string): { ok: boolean; msg: string } {
    const res = this.endgame.upgradeResearch(id);
    if (res.ok) this.recomputeStats();
    return res;
  }

  public collectVillage(): string {
    const res = this.endgame.collectVillage();
    this.meta.crystals += res.crystals;
    this.meta.forks += res.forks;
    return `收获：💎水晶+${res.crystals} 🪨矿石+${res.ore} 🍴叉子+${res.forks} 特性点+${res.traitPts}`;
  }

  public upgradeVillageBuilding(id: string): { ok: boolean; msg: string } {
    return this.endgame.upgradeVillageBuilding(id);
  }

  public claimOfflineReward(): boolean {
    if (!this.pendingOfflineReward) return false;
    this.gold = this.gold.add(this.pendingOfflineReward.gold);
    this.pendingOfflineReward = null;
    return true;
  }

  public clearDungeonResult(): void {
    this.lastDungeonResult = null;
  }

  public claimQuestReward(): number {
    const reward = this.quests.claim(this.stageIndex);
    if (reward > 0) this.gems += reward;
    return reward;
  }

  private grantLegionRewards(): boolean {
    const roster = this.meta.slimes;
    let changed = false;
    const grant = (id: SlimeId, eligible: boolean) => {
      if (eligible && !roster[id].unlocked) {
        roster[id].unlocked = true;
        changed = true;
      }
    };
    grant('venom', this.maxStageReached > 5);
    grant('stone', this.maxStageReached > 10);
    grant('dragonkin', this.maxStageReached > 50);
    grant('aurora', this.maxStageReached > 80);
    grant('miner', this.endgame.mineDepth >= 15);
    grant('alchemist', this.endgame.mineDepth >= 40);
    grant('mech', this.shop.passPremiumClaimed.has(MECH_PASS_STAGE));
    grant('bat', this.meta.fragments.bat >= FRAGMENTS_REQUIRED);
    grant('priest', this.meta.fragments.priest >= FRAGMENTS_REQUIRED);
    grant('echo', Object.values(roster).filter(s => s.unlocked).length >= 18);
    grant('genesis', this.eventScheduler.mythicShards >= 10);
    return changed;
  }

  // ===== 阶段 C：千层魔塔、试炼塔与周期活动接口 =====
  public challengeTowerFloor(): { ok: boolean; msg: string } {
    const floor = this.eventScheduler.towerFloor;
    if (floor > 1000) return { ok: false, msg: '已通关全部 1,000 层无尽深渊魔塔！' };
    const rule = getTowerBossRule(floor);
    if (this.maxStageReached < rule.recommendedStage) {
      return {
        ok: false,
        msg: `第 ${floor} 层【${rule.ruleName}】战力不足，建议推进至第 ${rule.recommendedStage} 关后再挑战！`,
      };
    }
    this.eventScheduler.towerFloor += 1;
    this.syncAchievements();
    let gemsGain = 40 + Math.floor(floor / 5) * 8;
    let oreGain = 8 + Math.floor(floor / 10) * 4;
    let shardsGain = 0;
    let forksGain = 0;
    let reforgeGain = 0;
    if (floor % 10 === 0) {
      gemsGain += 200;
      forksGain += 25;
      this.summon.tickets.equip += 2;
    }
    if (floor % 50 === 0) {
      reforgeGain += 5;
      shardsGain += 2;
    }
    if (floor % 100 === 0) {
      shardsGain += 3;
      gemsGain += 500;
    }
    this.gems += gemsGain;
    this.endgame.ore += oreGain;
    this.meta.forks += forksGain;
    this.collection.reforgeStones += reforgeGain;
    this.eventScheduler.mythicShards += shardsGain;
    if (this.grantLegionRewards()) this.recomputeStats();
    return {
      ok: true,
      msg: `攻克魔塔第 ${floor} 层！钻石+${gemsGain} 蓝矿+${oreGain}${shardsGain > 0 ? ` 神话碎片+${shardsGain}` : ''}`,
    };
  }

  public challengeDailyTrial(): { ok: boolean; msg: string } {
    const day = this.eventScheduler.getCurrentDayIndex();
    if (this.eventScheduler.trialClearedDay === day) {
      return { ok: false, msg: '今日试炼塔已通关，明日 0 点刷新！' };
    }
    const weekday = getUtc8Weekday(day);
    const info = getDailyTrialInfo(weekday);
    const mult = weekday === 0 ? 2 : 1;
    this.eventScheduler.trialClearedDay = day;
    this.gems += 150 * mult;
    this.collection.reforgeStones += 3 * mult;
    this.meta.crystals += 45 * mult;
    this.endgame.traitPoints += 30 * mult;
    return { ok: true, msg: `通关【${info.name}】！钻石+${150 * mult} 重铸石+${3 * mult} 水晶+${45 * mult}` };
  }

  public claimWeeklyMilestone(index: number): { ok: boolean; msg: string } {
    const ms = this.eventScheduler.claimWeeklyMilestone(index);
    if (!ms) return { ok: false, msg: '未达标或已领取该档位奖励' };
    this.gems += ms.gems;
    this.collection.reforgeStones += ms.reforgeStones ?? 0;
    this.endgame.traitPoints += ms.traitPoints ?? 0;
    this.meta.forks += ms.forks ?? 0;
    this.eventScheduler.mythicShards += ms.mythicShards ?? 0;
    if (this.grantLegionRewards()) this.recomputeStats();
    return { ok: true, msg: `领取周活动档位奖励：钻石+${ms.gems}！` };
  }

  public challengeWorldBoss(): { ok: boolean; msg: string } {
    const ev = this.eventScheduler.getActiveWeeklyEvent();
    if (ev.type !== 'world_boss') return { ok: false, msg: '当前非世界 Boss 讨伐周' };
    if (this.eventScheduler.worldBossAttemptsToday <= 0) return { ok: false, msg: '今日挑战次数已用完' };
    this.eventScheduler.worldBossAttemptsToday -= 1;
    this.eventScheduler.recordWeeklyProgress('world_boss', 1);
    const gemsGain = 120 + this.maxStageReached * 6;
    this.gems += gemsGain;
    return { ok: true, msg: `完成世界 Boss 讨伐！进度 +1，获得钻石 +${gemsGain}` };
  }

  public rollMonopolyDice(fixedRoll?: number): { ok: boolean; msg: string } {
    const res = this.eventScheduler.rollMonopolyDice(fixedRoll);
    if (!res.ok) return { ok: false, msg: '活动行动点不足（扫荡副本或跨天可获赠）' };
    this.gems += res.gemsGained;
    this.collection.reforgeStones += res.reforgeGained;
    this.endgame.traitPoints += res.traitGained;
    this.meta.forks += res.forksGained;
    this.achievements.increment('eventActions', 1);
    this.syncAchievements();
    return {
      ok: true,
      msg: `掷出 ${res.roll} 点 → ${res.tile.label}${res.passedStart ? '（绕圈+30代币）' : ''}，代币+${res.tokensGained}`,
    };
  }

  public flipDeepSeaTile(index = -1): { ok: boolean; msg: string } {
    const res = this.eventScheduler.flipDeepSeaTile(index);
    if (!res.ok || !res.tile) return { ok: false, msg: '活动行动点不足（扫荡副本或跨天可获赠）' };
    this.gems += res.gemsGained;
    this.collection.reforgeStones += res.reforgeGained;
    this.achievements.increment('eventActions', 1);
    this.syncAchievements();
    return {
      ok: true,
      msg: `翻开「${res.tile.label}」${res.boardCleared ? '（整盘刷新 +25 代币！）' : ''}，代币+${res.tokensGained}`,
    };
  }

  public raidGoblinFestival(fixedCrit?: boolean): { ok: boolean; msg: string } {
    const res = this.eventScheduler.raidGoblinFestival(fixedCrit);
    if (!res.ok) return { ok: false, msg: '活动行动点不足（扫荡副本或跨天可获赠）' };
    this.gems += res.gemsGained;
    this.meta.forks += res.forksGained;
    this.achievements.increment('eventActions', 1);
    this.syncAchievements();
    return {
      ok: true,
      msg: `${res.isCrit ? '💥 黄金大爆！' : '讨伐黄金哥布林！'}代币+${res.tokensGained}，钻石+${res.gemsGained}，叉子+${res.forksGained}`,
    };
  }

  public nurtureDragonEgg(fixedResonance?: boolean): { ok: boolean; msg: string } {
    const res = this.eventScheduler.nurtureDragonEgg(fixedResonance);
    if (!res.ok) return { ok: false, msg: '活动行动点不足（扫荡副本或跨天可获赠）' };
    this.gems += res.gemsGained;
    this.endgame.traitPoints += res.traitGained;
    this.achievements.increment('eventActions', 1);
    this.syncAchievements();
    return {
      ok: true,
      msg: `${res.resonance ? '✨ 龙焰共鸣！' : '注入龙焰！'}${
        res.hatched ? ' 🐉 龙蛋孵化成功（神话碎片 +1）！' : `当前进度 ${res.progress}%`
      }，代币+${res.tokensGained}`,
    };
  }

  public buyEventShopItem(id: string): { ok: boolean; msg: string } {
    const item = EVENT_SHOP_CATALOG.find((x) => x.id === id);
    if (!item) return { ok: false, msg: '未知活动商品' };
    const bought = this.eventScheduler.eventShopBought[id] || 0;
    if (bought >= item.limit) return { ok: false, msg: '已达活动限购次数' };
    if (this.eventScheduler.eventTokens < item.costTokens) {
      return { ok: false, msg: `活动代币不足（需要 ${item.costTokens}）` };
    }
    this.eventScheduler.eventTokens -= item.costTokens;
    this.eventScheduler.eventShopBought[id] = bought + 1;
    if (item.rewardType === 'slime' && item.slimeId) {
      this.meta.slimes[item.slimeId].unlocked = true;
      this.grantLegionRewards();
      this.recomputeStats();
    } else if (item.rewardType === 'reforge') {
      this.collection.reforgeStones += item.amount;
    } else if (item.rewardType === 'trait') {
      this.endgame.traitPoints += item.amount;
    } else if (item.rewardType === 'forks') {
      this.meta.forks += item.amount;
    } else if (item.rewardType === 'gems') {
      this.gems += item.amount;
    } else if (item.rewardType === 'mythicShard') {
      this.eventScheduler.mythicShards += item.amount;
      if (this.grantLegionRewards()) this.recomputeStats();
    }
    return { ok: true, msg: `成功兑换【${item.name}】！` };
  }

  public debugSimulateNextDay(): string {
    this.eventScheduler.debugDayOffset += 1;
    const sync = this.eventScheduler.syncClock();
    if (sync.dayChanged) {
      this.meta.refillAllDungeonKeys(this.shop.privileges.extraDailyKey ? 1 : 0);
      for (const p of ['equip', 'skill', 'companion'] as const) {
        this.summon.pools[p].lastFreePullDay = null;
      }
    }
    return `已模拟跨天（第 ${this.eventScheduler.getCurrentDayIndex()} 天）`;
  }

  public debugSwitchNextWeek(): string {
    this.eventScheduler.debugWeekOffset += 1;
    this.eventScheduler.syncClock();
    return `已切换至：${this.eventScheduler.getActiveWeeklyEvent().name}`;
  }

  public debugSwitchNextBiweek(): string {
    this.eventScheduler.debugBiweekOffset += 1;
    this.eventScheduler.syncClock();
    return `已切换主题活动：${this.eventScheduler.getActiveBiweeklyTheme().name}`;
  }

  public canAssist(slot: 0 | 1): boolean {
    return isFeatureUnlocked(slot === 0 ? 'slimeAssist1' : 'slimeAssist2', this.maxStageReached);
  }

  public setAssist(slot: 0 | 1, id: SlimeId | null): boolean {
    if ((slot !== 0 && slot !== 1) || !this.canAssist(slot)) return false;
    const slots = this.meta.assists;
    if (id !== null && (!this.meta.slimes[id]?.unlocked || this.meta.activeSlimeId === id || slots.includes(id))) return false;
    slots[slot] = id;
    this.assistTimers[slot] = ASSIST_INTERVAL;
    return true;
  }

  public unlockOrEquipSlime(id: SlimeId): { ok: boolean; message: string } {
    const def = SLIME_CATALOG.find((s) => s.id === id);
    if (!def) return { ok: false, message: '未知史莱姆' };
    const st = this.meta.slimes[id];
    if (!st.unlocked) {
      if (!def.unlockGems) return { ok: false, message: def.source };
      if (this.gems < def.unlockGems) {
        return { ok: false, message: `需要 ${def.unlockGems} 钻石才能解锁【${def.name}】` };
      }
      this.gems -= def.unlockGems;
      st.unlocked = true;
      this.grantLegionRewards();
      this.meta.equipSlime(id);
      this.recomputeStats();
      return { ok: true, message: `成功解锁并出战【${def.name}】！` };
    }
    this.meta.equipSlime(id);
    this.slimeUltTimer = 1.2;
    return { ok: true, message: `已切换出战【${def.name}】` };
  }

  public upgradeSlime(id: SlimeId): boolean {
    if (!this.meta.upgradeSlime(id)) return false;
    this.recomputeStats();
    return true;
  }

  public activateBlessing(id: BlessingId): void {
    this.meta.activateBlessing(id);
    this.recomputeStats();
  }

  public enterDungeon(id: DungeonId): { ok: boolean; message?: string } {
    if (this.activeDungeon) return { ok: false, message: '当前已在副本中' };
    const def = DUNGEON_CATALOG.find((d) => d.id === id);
    if (!def) return { ok: false, message: '未知副本' };
    const prog = this.meta.dungeons[id];
    if (prog.keys <= 0) return { ok: false, message: '钥匙不足！可点击右上角免费补充钥匙' };

    prog.keys -= 1;
    this.phase = 'DUNGEON_FIGHT';
    this.heroHp = this.stats.maxHp;
    this.projectiles = [];
    const totalWaves = id === 'boss_rush' || id === 'rune_secret' ? 3 : 1;

    this.activeDungeon = {
      id,
      name: def.name,
      level: prog.level,
      wave: 1,
      totalWaves,
      timer: def.timeLimitSec,
      timeLimit: def.timeLimitSec,
      damageDealtTotal: BigNumber.ZERO,
    };

    this.spawnDungeonWave();
    return { ok: true };
  }

  public sweepDungeon(id: DungeonId): { ok: boolean; message?: string } {
    if (this.activeDungeon) return { ok: false, message: '请先结束当前副本战斗' };
    const def = DUNGEON_CATALOG.find((d) => d.id === id);
    const prog = this.meta.dungeons[id];
    if (!def || !prog) return { ok: false, message: '未知副本' };
    if (prog.level <= 1) return { ok: false, message: '先挑战通关第 1 层后即可一键扫荡！' };
    if (prog.keys <= 0) return { ok: false, message: '钥匙不足！可点击免费补充钥匙' };

    prog.keys -= 1;
    this.settleDungeonRewards(id, prog.level - 1, true, false);
    return { ok: true };
  }

  public exitDungeon(): void {
    if (!this.activeDungeon) return;
    this.activeDungeon = null;
    this.heroHp = this.stats.maxHp;
    this.startMarch(true);
  }

  private executeSummon(
    pool: PoolType,
    pulls: number,
    usedTickets: number,
    spentGems: number,
    isFreePull: boolean
  ): SummonBatchSummary {
    const poolMeta = this.summon.getPoolMeta(pool);
    const items = this.collection.rollGacha(pool, pulls, {
      wishlistItemId: poolMeta.wishlistItemId,
      pityLegend: poolMeta.pityLegend,
      pityMythic: poolMeta.pityMythic,
      onPityUpdate: (nextLegend, nextMythic) => {
        this.summon.updatePity(pool, nextLegend, nextMythic);
      },
    });
    this.quests.record('GACHA_PULL', pulls);
    this.eventScheduler.recordWeeklyProgress('summon_carnival', pulls);
    this.achievements.increment('gachaPulls', pulls);
    const ancientHits = items.filter((i) => Boolean(i.isAncient)).length;
    if (ancientHits > 0) this.achievements.increment('ancientCount', ancientHits);
    const highRarityHits = items.filter((i) => RARITY_MAP[i.rarity].order >= RARITY_MAP.legendary.order).length;
    if (pulls >= 11 && highRarityHits >= 2) this.achievements.increment('doubleGoldPulls', 1);
    if (items.some((i) => Boolean(i.isFakeout))) this.achievements.increment('fakeoutCount', 1);
    this.recomputeStats();
    this.syncEquippedLoadout();

    const highestRarity = items[0]?.rarity ?? 'common';
    const summary: SummonBatchSummary = {
      pool,
      items,
      highestRarity,
      animationTier: resolveAnimationTier(highestRarity),
      hasFakeout: items.some((i) => Boolean(i.isFakeout)),
      usedTickets,
      spentGems,
      isFreePull,
    };
    this.events.emit('summonCompleted', summary);
    return summary;
  }

  public pullGachaDetailed(pool: PoolType, pulls: 1 | 11 | 35): SummonBatchSummary | null {
    const { usedTickets, gemCost } = this.summon.calculatePullCost(pool, pulls);
    if (this.gems < gemCost) return null;
    if (usedTickets > 0) this.summon.consumeTickets(pool, usedTickets);
    this.gems -= gemCost;
    return this.executeSummon(pool, pulls, usedTickets, gemCost, false);
  }

  public pullGacha(pool: PoolType, pulls: 1 | 11 | 35): GachaPullResult[] | null {
    const summary = this.pullGachaDetailed(pool, pulls);
    return summary ? summary.items : null;
  }

  public pullDailyFreeGacha(pool: PoolType): SummonBatchSummary | null {
    const dayKey = this.shop.getCurrentDayKey();
    if (!this.summon.canClaimDailyFreePull(pool, dayKey)) return null;
    this.summon.markDailyFreePullUsed(pool, dayKey);
    return this.executeSummon(pool, 1, 0, 0, true);
  }

  public setSummonWishlist(pool: PoolType, itemId: string | null): { ok: boolean; msg: string } {
    return this.summon.setWishlist(pool, itemId, this.collection.pools[pool].level);
  }

  public toggleSummonFastMode(): boolean {
    return this.summon.toggleFastMode();
  }

  public addSummonTickets(pool: PoolType, count: number): number {
    return this.summon.addTickets(pool, count);
  }

  public enhancePool(pool: PoolType): EnhanceSummary {
    const summary = this.collection.enhanceAll(pool);
    if (summary.upgradedLevels > 0 || summary.mergedCount > 0) {
      this.quests.record('ENHANCE_ANY', 1);
      this.achievements.increment('enhanceActions', 1);
      this.recomputeStats();
      this.syncEquippedLoadout();
    }
    return summary;
  }

  public equipGear(id: string): boolean {
    if (!this.collection.equipItem(id)) return false;
    this.recomputeStats();
    return true;
  }

  public autoEquipBestGear(): boolean {
    if (!this.collection.autoEquipBest()) return false;
    this.recomputeStats();
    return true;
  }

  public toggleSkillEquip(id: SkillId): boolean {
    if (!this.collection.toggleEquipSkill(id)) return false;
    this.syncEquippedLoadout();
    this.syncAchievements();
    return true;
  }

  public toggleCompanionEquip(id: CompanionId): boolean {
    if (!this.collection.toggleEquipCompanion(id)) return false;
    this.syncEquippedLoadout();
    this.syncAchievements();
    return true;
  }

  public toggleSpeed(): void {
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
  }

  public toggleAutoSkill(): void {
    this.autoSkill = !this.autoSkill;
  }

  // ===== 长期成就与荣誉段位系统接口 =====
  public getCombatPower(): BigNumber {
    return this.stats.atk
      .mul((1 + this.stats.critRate * (this.stats.critDmg - 1)) * this.stats.aspd * 10)
      .add(this.stats.maxHp.mul(0.25))
      .floor();
  }

  public collectAchievementMetrics(): DerivedMetrics {
    let totalBaseStatLevel = 0;
    let totalAdvStatLevel = 0;
    for (const def of STAT_DEFINITIONS) {
      const lv = this.statLevels[def.key] ?? 0;
      if (def.tier === 'basic') totalBaseStatLevel += lv;
      else totalAdvStatLevel += lv;
    }

    let catalogUnlocked = 0;
    let maxItemLevel = 0;
    for (const st of Object.values(this.collection.items)) {
      if (st.unlocked) {
        catalogUnlocked += 1;
        if (st.level > maxItemLevel) maxItemLevel = st.level;
      }
    }

    let slimeUnlocked = 0;
    let slimeTotalLevel = 0;
    let slimeBreakthroughs = 0;
    for (const st of Object.values(this.meta.slimes)) {
      if (st.unlocked) {
        slimeUnlocked += 1;
        slimeTotalLevel += st.level;
        slimeBreakthroughs += Math.floor(st.level / 20);
      }
    }

    const maxPoolLevel = Math.max(
      this.collection.pools.equip.level,
      this.collection.pools.skill.level,
      this.collection.pools.companion.level
    );

    let relicUnlocked = 0;
    let relicMythicCount = 0;
    for (const def of RELIC_CATALOG) {
      const lv = this.endgame.relicLevels[def.id] ?? 0;
      if (lv > 0) {
        relicUnlocked += 1;
        if (getRelicEvolutionMeta(def, lv).grade === 'mythic') {
          relicMythicCount += 1;
        }
      }
    }

    let researchTotalLevel = 0;
    for (const lv of Object.values(this.endgame.researchLevels)) researchTotalLevel += lv || 0;

    let villageTotalLevel = 0;
    for (const lv of Object.values(this.endgame.villageLevels)) villageTotalLevel += lv || 0;

    let sssTraitCount = 0;
    for (const slot of this.endgame.traits) {
      if (slot.grade === 'SSS') sssTraitCount += 1;
    }
    const synergyCounts = this.endgame.getTraitSynergyCounts();
    const maxTraitSynergy = Math.max(0, ...Object.values(synergyCounts));

    const activeAssistCount = this.meta.assists.filter((id) => id !== null).length;
    const fullLoadout =
      this.collection.equippedSkills.length >= MAX_SKILL_SLOTS &&
      this.collection.equippedCompanions.length >= MAX_COMPANION_SLOTS
        ? 1
        : 0;

    return {
      maxStage: this.maxStageReached,
      totalBaseStatLevel,
      totalAdvStatLevel,
      catalogUnlocked,
      slimeUnlocked,
      slimeTotalLevel,
      slimeBreakthroughs,
      maxItemLevel,
      maxPoolLevel,
      relicUnlocked,
      relicMythicCount,
      mineDepth: this.endgame.mineDepth,
      towerFloor: Math.max(0, this.eventScheduler.towerFloor - 1),
      researchTotalLevel,
      villageTotalLevel,
      sssTraitCount,
      maxTraitSynergy,
      activeAssistCount,
      fullLoadout,
      currentCombatPower: this.getCombatPower(),
    };
  }

  public syncAchievements(silent = false): NewlyUnlockedAchievement[] {
    const newly = this.achievements.syncMetrics(this.collectAchievementMetrics(), silent);
    if (!silent && newly.length > 0) {
      this.events.emit('achievementUnlocked', { items: newly });
    }
    return newly;
  }

  private applyAchievementReward(reward: AchievementReward): string[] {
    if (reward.gems) this.gems += reward.gems;
    if (reward.crystals) this.meta.crystals += reward.crystals;
    if (reward.forks) this.meta.forks += reward.forks;
    if (reward.traitPoints) this.endgame.traitPoints += reward.traitPoints;
    if (reward.reforgeStones) this.collection.reforgeStones += reward.reforgeStones;
    if (reward.equipTickets) this.summon.tickets.equip += reward.equipTickets;
    if (reward.skillTickets) this.summon.tickets.skill += reward.skillTickets;
    if (reward.companionTickets) this.summon.tickets.companion += reward.companionTickets;
    return formatRewardSummary(reward);
  }

  public claimAchievementChain(chainId: string): { ok: boolean; msg: string } {
    this.syncAchievements(true);
    const reward = this.achievements.claimChain(chainId);
    if (!reward) return { ok: false, msg: '该成就当前阶段尚未达成或已领取' };
    const parts = this.applyAchievementReward(reward);
    return { ok: true, msg: parts.length > 0 ? `领取成功：${parts.join('、')}` : '已领取成就点数' };
  }

  public claimSingleAchievement(singleId: string): { ok: boolean; msg: string } {
    this.syncAchievements(true);
    const reward = this.achievements.claimSingle(singleId);
    if (!reward) return { ok: false, msg: '该成就尚未达成或已领取' };
    const parts = this.applyAchievementReward(reward);
    return { ok: true, msg: parts.length > 0 ? `领取成功：${parts.join('、')}` : '已领取成就点数' };
  }

  public claimHonorRank(rank: number): { ok: boolean; msg: string } {
    const reward = this.achievements.claimRank(rank);
    if (!reward) return { ok: false, msg: '尚未达到该荣誉段位或已领取晋升大礼' };
    const parts = this.applyAchievementReward(reward);
    return { ok: true, msg: parts.length > 0 ? `晋升大礼已领：${parts.join('、')}` : '已领取段位晋升礼' };
  }

  public claimAllAchievements(): { ok: boolean; count: number; msg: string } {
    this.syncAchievements(true);
    const { reward, claimedCount } = this.achievements.claimAll();
    if (claimedCount <= 0) return { ok: false, count: 0, msg: '当前没有可领取的成就或段位奖励' };
    const parts = isRewardEmpty(reward) ? [] : this.applyAchievementReward(reward);
    return {
      ok: true,
      count: claimedCount,
      msg: parts.length > 0 ? `一键领取 ${claimedCount} 项：${parts.join('、')}` : `一键领取 ${claimedCount} 项成就`,
    };
  }

  public equipTitle(titleId: string | null): { ok: boolean; msg: string } {
    const ok = this.achievements.equipTitle(titleId);
    if (!ok) return { ok: false, msg: '该荣誉称号尚未解锁' };
    const equipped = this.achievements.getEquippedTitle();
    return { ok: true, msg: equipped ? `已佩戴称号【${equipped.name}】` : '已卸下当前称号' };
  }

  public getAchievementViews(): {
    summary: AchievementSummaryView;
    chains: AchievementChainView[];
    singles: SingleAchievementView[];
    ranks: HonorRankView[];
    titles: TitleView[];
  } {
    const derived = this.collectAchievementMetrics();
    this.achievements.syncMetrics(derived, true);
    return {
      summary: this.achievements.getSummary(),
      chains: this.achievements.getChainViews(derived),
      singles: this.achievements.getSingleViews(derived),
      ranks: this.achievements.getRankViews(),
      titles: this.achievements.getTitleViews(),
    };
  }

  public challengeBoss(): void {
    if (this.phase === 'BOSS_FIGHT' || this.activeDungeon) return;
    this.isLooping = false;
    this.autoRetryTimer = 0;
    this.waveIndex = WAVES_PER_STAGE;
    this.monsters = [];
    this.projectiles = [];
    this.heroHp = this.stats.maxHp;
    this.startBossFight();
  }

  public castSkill(skillId: SkillId): boolean {
    const skill = this.activeSkills.find((s) => s.id === skillId);
    if (!skill || skill.remaining > 0) return false;

    const aliveTargets = this.monsters.filter((m) => m.alive && m.x <= ATTACK_RANGE_MAX_X);
    if (aliveTargets.length === 0) return false;

    const skillDef = SKILL_CATALOG.find((s) => s.id === skillId);
    const skillState = this.collection.getItemState(skillId);
    const traitVal = skillDef
      ? skillState.level >= 50
        ? skillDef.signatureTrait.awake50Value
        : skillState.level >= 20
          ? skillDef.signatureTrait.awake20Value
          : skillDef.signatureTrait.baseValue
      : 0;

    // 技能冷却应用进阶技能急速 + 套装/元素/种族共鸣 + 遗物 CDR（总上限 55%）
    const endMult = this.endgame.getMultipliers();
    const totalCdr = Math.min(0.55, this.stats.advanced.skillHasteCdr + this.bonuses.skillCdrAdd + endMult.skillCdrAdd);
    const effectiveCooldown = Math.max(1.0, skill.cooldown * (1 - totalCdr));
    skill.remaining = effectiveCooldown;

    // 遗物流派机制③：奥术回响流（装备史莱姆面具/幻影假面或巨龙雕像，35% 概率返还 40% 冷却并爆波）
    const maskId = this.endgame.equippedRelics.mask;
    const statueId = this.endgame.equippedRelics.statue;
    if ((maskId === 'rel_mask_skill' || maskId === 'rel_mask_phantom' || statueId === 'rel_stat_skill') && Math.random() < 0.35) {
      skill.remaining = effectiveCooldown * 0.6;
      this.events.emit('relicProc', {
        kind: 'skill_echo',
        label: '✦ 奥术回响 -40%CD',
        targets: aliveTargets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
      });
    }

    // 装备传奇词条【冷却清零】：8% 概率瞬间刷新全部技能冷却
    if (this.bonuses.affixSummary.hasCdReset && Math.random() < 0.08) {
      for (const s of this.activeSkills) s.remaining = 0;
    }

    const targetSnapshot = aliveTargets.map((m) => ({ id: m.id, x: m.x, y: m.y }));
    this.events.emit('skillCast', { skillId, targets: targetSnapshot });

    // 同伴性格【跟风怪】：主角放技能时白嫖一次协同攻击
    const frontForCopycat = aliveTargets[0];
    if (frontForCopycat) {
      for (const comp of this.companions) {
        if (comp.personality === 'copycat') {
          this.fireCompanionProjectile(comp, frontForCopycat);
        }
      }
    }

    if (skillId === 'rage') {
      this.rageTimer = 5.0;
      return true;
    }

    if (skillId === 'barrage') {
      // 元素 Combo④：物理连击 + 奥术狂暴 = 无限弹幕（子弹数翻倍）
      const isInfiniteBarrage = this.rageTimer > 0;
      const count = isInfiniteBarrage ? 10 : 5;
      if (isInfiniteBarrage) {
        this.events.emit('relicProc', {
          kind: 'skill_echo',
          label: '🌀 无限弹幕 x2!',
          targets: aliveTargets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
        });
      }
      for (let i = 0; i < count; i++) {
        const target = aliveTargets[i % aliveTargets.length];
        const isCrit = Math.random() < this.getEffectiveCritRate();
        const mult = (skill.damageMultiplier / 2.2) * (isCrit ? this.stats.critDmg : 1);
        const damage = this.stats.atk.mul(mult).floor().max(1);
        this.projectiles.push({
          id: this.nextEntityId++,
          source: 'barrage',
          x: HERO_X + 26 - i * 16,
          y: GROUND_Y - 22 - (i % 3) * 14,
          targetId: target.id,
          speed: 780 + i * 25,
          color: 0x4ade80,
          damage,
          isCrit,
        });
        // 弹射果冻专属特性：概率追加 1 发弹射伤害至相邻目标
        if (skillDef?.signatureTrait.kind === 'bounce' && aliveTargets.length > 1 && Math.random() < traitVal) {
          const nextTarget = aliveTargets[(i + 1) % aliveTargets.length];
          this.applyDamageToMonster(nextTarget, damage.mul(0.65).floor().max(1), isCrit, skillId);
        }
      }
      return true;
    }

    const traitKind = skillDef?.signatureTrait.kind;
    const elem = skillDef?.element;
    for (let idx = 0; idx < aliveTargets.length; idx++) {
      const target = aliveTargets[idx];
      const isLastBounce = traitKind === 'bounce' && idx === aliveTargets.length - 1;
      const isMeltCombo = (elem === 'fire' && target.slowTimer > 0) || (elem === 'ice' && (target.burnTimer ?? 0) > 0);
      const isSuperconduct =
        (elem === 'thunder' && target.slowTimer > 0) || (elem === 'ice' && (target.shockTimer ?? 0) > 0);
      const isPoisonBoom =
        (elem === 'fire' && Boolean(target.poison)) || (elem === 'poison' && (target.burnTimer ?? 0) > 0);

      const isCrit =
        isLastBounce || isMeltCombo || Math.random() < Math.min(1, this.getEffectiveCritRate() + 0.15);
      const variance = 0.94 + Math.random() * 0.12;
      const bounceBonus = traitKind === 'bounce' ? 1 + idx * traitVal : 1;
      const burnBonus = traitKind === 'burn_zone' ? 1 + traitVal : 1;
      const comboMult = (isSuperconduct ? 1.5 : 1) * (isMeltCombo ? 1.35 : 1);
      const mult =
        skill.damageMultiplier * bounceBonus * burnBonus * comboMult * (isCrit ? this.stats.critDmg : 1) * variance;
      const damage = this.stats.atk.mul(mult).floor().max(1);

      if (elem === 'fire') target.burnTimer = Math.max(target.burnTimer ?? 0, 4.0);
      if (elem === 'thunder') target.shockTimer = Math.max(target.shockTimer ?? 0, 4.0);
      if (elem === 'poison' && !target.poison) {
        target.poison = { remaining: 3, timer: 1, damage: this.stats.atk.mul(0.4).floor().max(1) };
      }
      if (elem === 'ice' || skillId === 'frost' || traitKind === 'stun') {
        target.slowTimer = Math.max(target.slowTimer, traitKind === 'stun' ? traitVal : 2.8);
      }
      if (traitKind === 'armor_break' || isSuperconduct) {
        target.armorBreakTimer = Math.max(target.armorBreakTimer ?? 0, isSuperconduct ? 5.0 : 4.0);
        target.armorBreakBonus = Math.max(target.armorBreakBonus ?? 0, isSuperconduct ? 0.25 : traitVal);
      }

      const wasAlive = target.alive;
      this.applyDamageToMonster(target, damage, isCrit, skillId);

      if (isSuperconduct) {
        this.events.emit('relicProc', {
          kind: 'element_resonance',
          label: '⚡ 超导碎裂!',
          targets: [{ id: target.id, x: target.x, y: target.y }],
        });
      } else if (isMeltCombo) {
        this.events.emit('relicProc', {
          kind: 'element_resonance',
          label: '🔥 极温融化!',
          targets: [{ id: target.id, x: target.x, y: target.y }],
        });
      }
      if (isPoisonBoom && target.alive) {
        const boomDmg = this.stats.atk.mul(1.8).floor().max(1);
        this.applyDamageToMonster(target, boomDmg, true, skillId);
        this.events.emit('relicProc', {
          kind: 'element_resonance',
          label: '☠️ 剧毒引爆!',
          targets: [{ id: target.id, x: target.x, y: target.y }],
        });
      }

      // 击杀传染 / 碎冰二次溅射
      if (traitKind === 'spread' && wasAlive && !target.alive) {
        const highestHpTarget = this.monsters
          .filter((m) => m.alive)
          .sort((a, b) => (b.hp.gt(a.hp) ? 1 : -1))[0];
        if (highestHpTarget) {
          this.applyDamageToMonster(highestHpTarget, damage.mul(traitVal).floor().max(1), false, skillId);
        }
      }
    }

    // 专属特性：命中返还 CD / 吸血 / 双影复刻
    if (traitKind === 'cd_refund' && skill.remaining > 0) {
      skill.remaining = Math.max(0.5, skill.remaining - aliveTargets.length * traitVal);
    } else if (traitKind === 'lifesteal') {
      this.heroHp = this.heroHp.add(this.stats.maxHp.mul(traitVal)).min(this.stats.maxHp);
    } else if (traitKind === 'double_cast') {
      const echoTargets = this.monsters.filter((m) => m.alive && m.x <= ATTACK_RANGE_MAX_X);
      for (const t of echoTargets) {
        const echoDmg = this.stats.atk.mul(skill.damageMultiplier * traitVal * 0.6).floor().max(1);
        this.applyDamageToMonster(t, echoDmg, false, skillId);
      }
    }

    return true;
  }

  public upgradeStat(key: StatKey, mode: BuyMode): boolean {
    if (!isStatUnlocked(key, this.maxStageReached)) return false;
    const plan = calculatePurchasePlan(key, this.statLevels[key], this.gold, mode);
    if (!plan.canAfford || plan.levelsToBuy <= 0) return false;

    this.gold = this.gold.sub(plan.cost).max(BigNumber.ZERO);
    this.statLevels[key] += plan.levelsToBuy;
    this.recomputeStats(key === 'hp');
    this.quests.record('UPGRADE_ANY', plan.levelsToBuy);

    this.events.emit('statUpgraded', {
      key,
      newLevel: this.statLevels[key],
      levelsGained: plan.levelsToBuy,
    });
    if (this.autoRetryBoss && this.isLooping && !this.activeDungeon) {
      this.challengeBoss();
    }
    return true;
  }

  public tick(rawDt: number): void {
    const realDt = Math.min(rawDt, 0.1);
    const clampedDt = realDt * this.speedMultiplier;
    this.analytics.advance(realDt);
    if (this.autoRetryBoss && this.isLooping && !this.activeDungeon) {
      this.autoRetryTimer += realDt;
      if (this.autoRetryTimer >= 60) {
        this.autoRetryTimer = 0;
        this.challengeBoss();
      }
    } else {
      this.autoRetryTimer = 0;
    }

    const attackActive = this.meta.blessings.atk.remainingSec > 0;
    this.meta.tickBlessings(realDt);
    if (attackActive && this.meta.blessings.atk.remainingSec === 0) this.recomputeStats();

    if (this.rageTimer > 0) this.rageTimer = Math.max(0, this.rageTimer - clampedDt);
    if (this.feverTimer > 0) this.feverTimer = Math.max(0, this.feverTimer - clampedDt);
    if (this.invincibleTimer > 0) this.invincibleTimer = Math.max(0, this.invincibleTimer - clampedDt);
    if (this.necklaceCounterCooldown > 0) this.necklaceCounterCooldown = Math.max(0, this.necklaceCounterCooldown - clampedDt);
    if (this.bookResonanceCooldown > 0) this.bookResonanceCooldown = Math.max(0, this.bookResonanceCooldown - clampedDt);

    for (const s of this.activeSkills) {
      if (s.remaining > 0) s.remaining = Math.max(0, s.remaining - clampedDt);
    }

    this.heroRegenAccum += clampedDt;
    if (this.heroRegenAccum >= 0.25) {
      const healAmount = this.stats.hpRegen.mul(this.heroRegenAccum);
      this.heroHp = this.heroHp.add(healAmount).min(this.stats.maxHp);
      this.heroRegenAccum = 0;
    }

    for (const m of this.monsters) {
      if (m.alive && m.poison) {
        m.poison.timer -= clampedDt;
        if (m.poison.timer <= 1e-8) {
          const poison = m.poison;
          poison.timer += 1;
          if (--poison.remaining === 0) m.poison = undefined;
          this.applyDamageToMonster(m, poison.damage, false, 'slime_ult');
        }
      }
      if (m.hitFlashTimer > 0) m.hitFlashTimer = Math.max(0, m.hitFlashTimer - clampedDt);
      if (m.knockbackOffset > 0) m.knockbackOffset = Math.max(0, m.knockbackOffset - clampedDt * 92);
      if (m.attackAnimTimer > 0) m.attackAnimTimer = Math.max(0, m.attackAnimTimer - clampedDt);
      if (m.slowTimer > 0) m.slowTimer = Math.max(0, m.slowTimer - clampedDt);
      if (m.burnTimer && m.burnTimer > 0) m.burnTimer = Math.max(0, m.burnTimer - clampedDt);
      if (m.shockTimer && m.shockTimer > 0) m.shockTimer = Math.max(0, m.shockTimer - clampedDt);
      if (m.armorBreakTimer && m.armorBreakTimer > 0) {
        m.armorBreakTimer = Math.max(0, m.armorBreakTimer - clampedDt);
        if (m.armorBreakTimer === 0) m.armorBreakBonus = 0;
      }
    }

    if (this.phase === 'MARCHING') {
      this.scrollDistance += clampedDt * 195;
      this.marchTimer -= clampedDt;
      if (this.marchTimer <= 0) this.spawnNextWave();
      return;
    }

    if (this.phase === 'BOSS_FIGHT') {
      this.bossTimer -= clampedDt;
      if (this.bossTimer <= 0) {
        this.handleBossFailure('TIMEOUT');
        return;
      }
    }

    if (this.phase === 'DUNGEON_FIGHT' && this.activeDungeon) {
      this.activeDungeon.timer -= clampedDt;
      if (this.activeDungeon.timer <= 0) {
        // 矮人王挑战：时间到按总伤害胜利结算；其他副本超时算失败
        const isDwarven = this.activeDungeon.id === 'dwarven_king';
        this.finishDungeon(isDwarven);
        return;
      }
    }

    // 史莱姆专属大招自动释放
    this.slimeUltTimer -= clampedDt;
    if (this.slimeUltTimer <= 0) {
      const aliveTargets = this.monsters.filter((m) => m.alive && m.x <= ATTACK_RANGE_MAX_X);
      if (aliveTargets.length > 0) {
        this.triggerSlimeUltimate(aliveTargets);
      }
    }

    const assistCdScale = this.endgame.equippedRelics.statue ? 0.8 : 1;
    for (const slot of [0, 1] as const) {
      const id = this.meta.assists[slot];
      if (!id || !this.canAssist(slot)) continue;
      this.assistTimers[slot] -= clampedDt;
      if (this.assistTimers[slot] > 1e-8) continue;
      const targets = this.monsters.filter(m => m.alive && m.x <= ATTACK_RANGE_MAX_X);
      if (!targets.length) continue;
      this.assistTimers[slot] = ASSIST_INTERVAL * assistCdScale;
      this.triggerSlimeUltimate(targets, SLIME_CATALOG.find(s => s.id === id)!, slot);
    }

    if (this.autoSkill) {
      for (const s of this.activeSkills) {
        if (s.remaining <= 0 && this.castSkill(s.id)) break;
      }
    }

    this.updateProjectiles(clampedDt);

    this.heroAttackTimer -= clampedDt;
    const frontMonster = this.getFrontAliveMonster();
    if (frontMonster && this.heroAttackTimer <= 0 && frontMonster.x <= ATTACK_RANGE_MAX_X) {
      this.fireHeroProjectile(frontMonster);
      const bless = this.meta.getBlessingMultipliers(this.shop.privileges.permanentBlessings);
      const effectiveAspd =
        this.stats.aspd *
        bless.aspdMult *
        (this.rageTimer > 0 ? 1.65 : 1) *
        (this.feverTimer > 0 ? 1.4 : 1);
      this.heroAttackTimer = 1 / effectiveAspd;
    }

    if (frontMonster && frontMonster.x <= ATTACK_RANGE_MAX_X) {
      const compAspdMult = 1 + this.endgame.getMultipliers().compAspdAdd;
      for (const comp of this.companions) {
        comp.attackTimer -= clampedDt;
        if (comp.attackTimer <= 0) {
          comp.attackTimer = comp.attackInterval / compAspdMult;
          this.fireCompanionProjectile(comp, frontMonster);
        }
      }
      // 同族 3 只合体奥义（每 15 秒自动触发）
      this.raceUltTimer -= clampedDt;
      if (this.raceUltTimer <= 0) {
        this.raceUltTimer = 15;
        this.triggerCompanionRaceUltimates();
      }
    }

    for (let i = 0; i < this.monsters.length; i++) {
      const m = this.monsters[i];
      if (!m.alive) continue;
      const slowFactor = m.slowTimer > 0 ? 0.42 : 1;
      const stopX = MELEE_STOP_X + (m.isBoss ? 26 : (i % 3) * 28);
      if (m.x > stopX) {
        m.isMoving = true;
        const moveSpeed = (m.isBoss ? 92 : 128) * m.moveSpeedMult * slowFactor;
        m.x = Math.max(stopX, m.x - moveSpeed * clampedDt);
      } else {
        m.isMoving = false;
        m.attackCooldown -= clampedDt * slowFactor;
        if (m.attackCooldown <= 0) {
          m.attackCooldown = m.isBoss ? 1.15 : 1.35;
          m.attackAnimTimer = 0.28;
          this.events.emit('monsterAttacked', {
            id: m.id,
            x: m.x,
            y: m.y,
            isBoss: m.isBoss,
          });
          this.damageHero(m.atk);
          if (this.heroHp.lte(0)) {
            this.handleHeroDefeated();
            return;
          }
        }
      }
    }

    if (!this.monsters.some((m) => m.alive)) {
      this.onWaveCleared();
    }
  }

  public getSnapshot(): BattleSnapshot {
    const metaStage = getStageMeta(this.stageIndex);
    const boss = this.monsters.find((m) => m.isBoss && m.alive) ?? null;
    return {
      stageIndex: this.stageIndex,
      maxStageReached: this.maxStageReached,
      stageLabel: metaStage.label,
      themeName: this.activeDungeon ? `副本 · ${this.activeDungeon.name} Lv.${this.activeDungeon.level}` : metaStage.theme.name,
      phase: this.phase,
      waveIndex: this.waveIndex,
      wavesPerStage: WAVES_PER_STAGE,
      isLooping: this.isLooping,
      bossTimer: Math.max(0, this.bossTimer),
      bossTimeLimit: BOSS_TIME_LIMIT_SEC + this.stats.advanced.bossTimeBonusSec,
      gold: this.gold,
      gems: this.gems,
      crystals: this.meta.crystals,
      forks: this.meta.forks,
      heroHp: this.heroHp,
      heroMaxHp: this.stats.maxHp,
      rageActive: this.rageTimer > 0,
      activeSlimeId: this.meta.activeSlimeId,
      stats: this.stats,
      bonuses: this.bonuses,
      statLevels: { ...this.statLevels },
      speedMultiplier: this.speedMultiplier,
      autoSkill: this.autoSkill,
      autoRetryBoss: this.autoRetryBoss,
      skills: this.activeSkills.map((s) => ({ ...s })),
      quest: this.quests.getCurrentQuest(this.stageIndex),
      achievementSummary: this.achievements.getSummary(),
      pendingOfflineReward: this.pendingOfflineReward,
      activeDungeon: this.activeDungeon
        ? {
            id: this.activeDungeon.id,
            name: this.activeDungeon.name,
            level: this.activeDungeon.level,
            wave: this.activeDungeon.wave,
            totalWaves: this.activeDungeon.totalWaves,
            timer: Math.max(0, this.activeDungeon.timer),
            timeLimit: this.activeDungeon.timeLimit,
          }
        : null,
      lastDungeonResult: this.lastDungeonResult,
      activeBoss: boss ? { name: boss.name, hp: boss.hp, maxHp: boss.maxHp } : null,
    };
  }

  private triggerSlimeUltimate(targets: MonsterEntity[], slimeDef: SlimeDef = this.meta.getActiveSlimeDef(), assistSlot?: number): void {
    const st = this.meta.slimes[slimeDef.id];
    const end = this.endgame.getMultipliers();
    const hasStatue = Boolean(this.endgame.equippedRelics.statue);
    if (assistSlot === undefined) this.slimeUltTimer = slimeDef.skillCooldown * (hasStatue ? 0.8 : 1);
    const power = assistSlot === undefined ? 1 : ASSIST_POWER;

    // 遗物流派机制⑥：军团大招流（装备雕像槽遗物，缩短大招CD 20% 并有 25% 概率触发双倍大招）
    const doubleUlt = hasStatue && Math.random() < 0.25;
    if (doubleUlt) {
      this.events.emit('relicProc', {
        kind: 'legion_ult',
        label: '🗿 军团双倍大招!',
        targets: targets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
      });
    }

    const scaledMult =
      power *
      slimeDef.skillMultiplier *
      (1 + (st.level - 1) * 0.08) *
      (1 + end.ultDmgAdd) *
      (doubleUlt ? 2 : 1);
    this.achievements.increment('slimeUltCasts', 1);
    this.events.emit('slimeUltimate', {
      assistSlot,
      slimeId: slimeDef.id,
      skillName: slimeDef.skillName,
      color: slimeDef.auraColor,
      targets: targets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
    });

    const id = slimeDef.id;
    if (id === 'stone') this.invincibleTimer = Math.max(this.invincibleTimer, 1);
    if (id === 'priest' || id === 'bat') this.heroHp = this.heroHp.add(this.stats.maxHp.mul(0.1 * power)).min(this.stats.maxHp);
    if (id === 'aurora') for (const skill of this.activeSkills) skill.remaining = Math.max(0, skill.remaining - 1);
    if (id === 'genesis' || id === 'pudding') this.rageTimer = Math.max(this.rageTimer, 2);
    if (id === 'miner' || id === 'alchemist') this.gold = this.gold.add(getMonsterStats(this.stageIndex, false).goldDrop);
    for (const target of targets) {
      const guaranteedCrit = id === 'thunder' || id === 'dragonkin' || Math.random() < this.getEffectiveCritRate();
      const mult = scaledMult * (id === 'valkyrie' && target.isBoss ? 2 : 1) * (guaranteedCrit ? this.stats.critDmg : 1);
      const damage = this.stats.atk.mul(mult).floor().max(1);
      if (id === 'frost' || id === 'traveler' || id === 'mermaid') target.slowTimer = 3.0;
      if (id === 'mermaid') {
        target.armorBreakBonus = Math.max(target.armorBreakBonus ?? 0, 0.2);
        target.armorBreakTimer = Math.max(target.armorBreakTimer ?? 0, 3);
      }
      if (id === 'venom' || id === 'dragonkin') {
        const tick = damage.mul(0.25).floor().max(1);
        target.poison = { remaining: 2, timer: 1, damage: tick };
        this.applyDamageToMonster(target, damage.mul(0.5).floor().max(1), guaranteedCrit, 'slime_ult');
      } else {
        this.applyDamageToMonster(target, damage, guaranteedCrit, 'slime_ult');
      }
    }
  }

  private spawnDungeonWave(): void {
    if (!this.activeDungeon) return;
    const d = this.activeDungeon;
    const scaleStage = Math.max(2, d.level * 3 + 2);
    const baseStats = getMonsterStats(scaleStage, d.id === 'boss_rush' || d.id === 'dwarven_king');
    this.monsters = [];

    if (d.id === 'boss_rush' || d.id === 'pet_paradise') {
      const isPet = d.id === 'pet_paradise';
      this.monsters.push({
        id: this.nextEntityId++,
        isBoss: true,
        variant: isPet ? 'golden' : 'normal',
        species: isPet ? 'goblin' : 'goblin',
        scaleFactor: 1,
        moveSpeedMult: isPet ? 1.15 : 1,
        name: isPet ? `萌宠守卫 Lv.${d.level}` : `讨伐首领 (${d.wave}/${d.totalWaves})`,
        color: isPet ? 0x06b6d4 : 0xdc2626,
        x: 440,
        y: GROUND_Y + 6,
        hp: baseStats.maxHp.mul(0.85 + d.wave * 0.35).floor().max(1),
        maxHp: baseStats.maxHp.mul(0.85 + d.wave * 0.35).floor().max(1),
        atk: baseStats.atk.mul(1.0).floor().max(1),
        goldDrop: BigNumber.ZERO,
        gemDrop: 0,
        attackCooldown: 1.0,
        attackAnimTimer: 0,
        hitFlashTimer: 0,
        knockbackOffset: 0,
        slowTimer: 0,
        isMoving: true,
        alive: true,
      });
    } else if (d.id === 'dwarven_king') {
      const hugeHp = baseStats.maxHp.mul(25).floor().max(1);
      this.monsters.push({
        id: this.nextEntityId++,
        isBoss: true,
        variant: 'elite',
        species: 'magma',
        scaleFactor: 1.1,
        moveSpeedMult: 0.85,
        name: `矮人王 Lv.${d.level}`,
        color: 0x7c3aed,
        x: 435,
        y: GROUND_Y + 6,
        hp: hugeHp,
        maxHp: hugeHp,
        atk: baseStats.atk.mul(0.4).floor().max(1),
        goldDrop: BigNumber.ZERO,
        gemDrop: 0,
        attackCooldown: 1.4,
        attackAnimTimer: 0,
        hitFlashTimer: 0,
        knockbackOffset: 0,
        slowTimer: 0,
        isMoving: true,
        alive: true,
      });
    } else {
      const count = d.id === 'gold_rush' ? 6 : 5;
      for (let i = 0; i < count; i++) {
        this.monsters.push({
          id: this.nextEntityId++,
          isBoss: false,
          variant: d.id === 'gold_rush' ? 'golden' : 'normal',
          species: d.id === 'gold_rush' ? 'goblin' : 'shadow',
          scaleFactor: 0.88 + Math.random() * 0.3,
          moveSpeedMult: 0.9 + Math.random() * 0.25,
          name: d.id === 'gold_rush' ? '黄金矿工' : '村庄守卫',
          color: d.id === 'gold_rush' ? 0xfacc15 : 0x10b981,
          x: 420 + i * 34,
          y: GROUND_Y + (Math.random() - 0.5) * 20,
          hp: baseStats.maxHp.mul(1.3).floor().max(1),
          maxHp: baseStats.maxHp.mul(1.3).floor().max(1),
          atk: baseStats.atk.mul(0.6).floor().max(1),
          goldDrop: BigNumber.ZERO,
          gemDrop: 0,
          attackCooldown: 0.9 + i * 0.12,
          attackAnimTimer: 0,
          hitFlashTimer: 0,
          knockbackOffset: 0,
          slowTimer: 0,
          isMoving: true,
          alive: true,
        });
      }
    }
  }

  private finishDungeon(victory: boolean): void {
    if (!this.activeDungeon) return;
    const d = this.activeDungeon;
    this.activeDungeon = null;
    this.settleDungeonRewards(d.id, d.level, victory, victory);
    this.heroHp = this.stats.maxHp;
    this.startMarch(true);
  }

  private settleDungeonRewards(id: DungeonId, level: number, victory: boolean, advanceLevel: boolean): void {
    const def = DUNGEON_CATALOG.find((d) => d.id === id)!;
    let gemsGained = 0;
    let goldGained = BigNumber.ZERO;
    let fragmentReward: string | undefined;
    let crystalsGained = 0;
    let forksGained = 0;
    let reforgeStonesGained = 0;
    let traitPointsGained = 0;
    let companionTicketsGained = 0;
    let bonusPulls: GachaPullResult[] = [];

    if (victory) {
      this.achievements.increment('dungeonClears', 1);
      this.eventScheduler.diceCount += 1; // 通关/扫荡日常副本固定送 1 枚星界骰子
      const member = id === 'boss_rush' ? 'bat' : id === 'village_raid' ? 'priest' : null;
      if (member && !this.meta.slimes[member].unlocked) {
        const count = ++this.meta.fragments[member];
        const name = SLIME_CATALOG.find(s => s.id === member)!.name;
        if (this.grantLegionRewards()) this.recomputeStats();
        fragmentReward = this.meta.slimes[member].unlocked
          ? '已解锁' + name : name + '碎片 ' + count + '/' + FRAGMENTS_REQUIRED;
      }
      if (advanceLevel) {
        this.meta.dungeons[id].level += 1;
      }
      if (id === 'boss_rush') {
        gemsGained = 320 + level * 90;
        this.gems += gemsGained;
      } else if (id === 'gold_rush') {
        const bless = this.meta.getBlessingMultipliers(this.shop.privileges.permanentBlessings);
        const baseGold = getMonsterStats(Math.max(this.stageIndex, level * 2), false).goldDrop;
        goldGained = baseGold.mul(48 * (1 + level * 0.45) * bless.goldMult).floor().max(50);
        this.gold = this.gold.add(goldGained);
      } else if (id === 'village_raid') {
        crystalsGained = 45 + level * 20;
        forksGained = 30 + level * 15;
        this.meta.crystals += crystalsGained;
        this.meta.forks += forksGained;
      } else if (id === 'dwarven_king') {
        const pullCount = Math.min(18, 6 + level * 2);
        const equipPulls = this.collection.rollGacha('equip', Math.ceil(pullCount * 0.6));
        const skillPulls = this.collection.rollGacha('skill', Math.floor(pullCount * 0.4));
        bonusPulls = [...equipPulls, ...skillPulls];
        crystalsGained = 25 + level * 10;
        this.meta.crystals += crystalsGained;
        this.recomputeStats();
        this.syncEquippedLoadout();
      } else if (id === 'rune_secret') {
        reforgeStonesGained = 4 + Math.floor(level * 1.5);
        traitPointsGained = 35 + level * 15;
        this.collection.reforgeStones += reforgeStonesGained;
        this.endgame.traitPoints += traitPointsGained;
      } else if (id === 'pet_paradise') {
        companionTicketsGained = 1 + Math.floor(level / 3);
        crystalsGained = 35 + level * 15;
        this.summon.tickets.companion += companionTicketsGained;
        this.meta.crystals += crystalsGained;
      }
    }

    this.lastDungeonResult = {
      dungeonId: id,
      dungeonName: def.name,
      level,
      victory,
      gemsGained,
      goldGained,
      fragmentReward,
      crystalsGained,
      forksGained,
      reforgeStonesGained,
      traitPointsGained,
      companionTicketsGained,
      bonusPulls,
    };
  }

  private getEffectiveCritRate(): number {
    return Math.min(1, this.stats.critRate + (this.rageTimer > 0 ? 0.3 : 0));
  }

  /**
   * 严格遵循铁律 2：全局 6 大加法乘区收束明细
   * FinalDPS = M1(基础属性) × M2(装备与图鉴) × M3(军团持有) × M4(终局构筑) × M5(暴击与Boss) × M6(局内临时)
   */
  public getMultiplierBreakdown(): SixMultiplierBreakdown {
    const base = computeHeroStats(this.statLevels);
    const slimeB = this.meta.getSlimeBonuses();
    const bless = this.meta.getBlessingMultipliers(this.shop.privileges.permanentBlessings);
    const end = this.endgame.getMultipliers();
    const shopBadges = this.shop.getPermBadgeBonuses();

    return {
      m1_baseAtk: base.atk,
      m2_equipAndCatalog: this.bonuses.equipAndCatalogAtkMult,
      m3_slimeLegion: slimeB.atkMult,
      m4_endgameBuild: end.atkMult + shopBadges.atk,
      m5_bossMult: end.bossDmgMult + shopBadges.bossDmg + this.bonuses.bossDmgAdd + base.advanced.bossDmgBonus,
      m6_tempBuff: bless.atkMult,
    };
  }

  private calculateFinalStats(): ComputedStats {
    const base = computeHeroStats(this.statLevels);
    const slimeB = this.meta.getSlimeBonuses();
    const bless = this.meta.getBlessingMultipliers(this.shop.privileges.permanentBlessings);
    const end = this.endgame.getMultipliers();
    const shopBadges = this.shop.getPermBadgeBonuses();

    // 乘区 1 × 乘区 2 × 乘区 3 × 乘区 4 × 乘区 6（乘区 5 暴击与 Boss 在伤害结算时单次相乘）
    const atkMult =
      this.bonuses.equipAndCatalogAtkMult *
      slimeB.atkMult *
      (end.atkMult + shopBadges.atk) *
      bless.atkMult;
    const hpMult = this.bonuses.equipAndCatalogHpMult * slimeB.hpMult * end.hpMult;
    const regenMult = hpMult * (1 + this.bonuses.affixSummary.hpRegenAdd) + end.hpRegenAdd * hpMult;
    const extraRegenFlat = base.maxHp.mul(hpMult * end.hpRegenAdd);

    return {
      atk: base.atk.mul(atkMult).floor().max(1),
      maxHp: base.maxHp.mul(hpMult).floor().max(1),
      hpRegen: base.hpRegen.mul(regenMult).add(extraRegenFlat).floor().max(1),
      aspd: Number((base.aspd * (end.aspdMult + this.bonuses.aspdAdd)).toFixed(2)),
      critRate: Math.min(1, base.critRate + end.critRateAdd + this.bonuses.critRateAdd),
      critDmg: base.critDmg + end.critDmgAdd + this.bonuses.critDmgAdd,
      advanced: base.advanced,
    };
  }

  private recomputeStats(healDeltaHp = false): void {
    const prevMaxHp = this.stats.maxHp;
    this.bonuses = this.collection.getCombatBonuses();
    this.stats = this.calculateFinalStats();
    if (healDeltaHp) {
      const delta = this.stats.maxHp.sub(prevMaxHp).max(BigNumber.ZERO);
      this.heroHp = this.heroHp.add(delta).min(this.stats.maxHp);
    } else {
      this.heroHp = this.heroHp.min(this.stats.maxHp);
    }
    this.syncAchievements();
  }

  private syncEquippedLoadout(): void {
    const prevCooldowns = new Map<SkillId, number>();
    for (const s of this.activeSkills) prevCooldowns.set(s.id, s.remaining);

    this.activeSkills = this.collection.equippedSkills.map((id, idx) => {
      const def = SKILL_CATALOG.find((s) => s.id === id)!;
      const st = this.collection.getItemState(id);
      return {
        id: def.id,
        name: def.name,
        icon: def.icon,
        cooldown: def.cooldown,
        remaining: prevCooldowns.get(id) ?? Math.min(def.cooldown, 0.5 + idx * 0.6),
        damageMultiplier: getScaledBonus(def.baseMultiplier, st.level),
        accentColor: def.accentColor,
      };
    });

    const prevCompTimers = new Map<CompanionId, number>();
    for (const c of this.companions) prevCompTimers.set(c.id, c.attackTimer);

    this.companions = this.collection.equippedCompanions
      .map((id, idx): CompanionRuntime | null => {
        const def = COMPANION_CATALOG.find((c) => c.id === id);
        if (!def) return null;
        const st = this.collection.getItemState(id);
        const offset = COMPANION_OFFSETS[idx % COMPANION_OFFSETS.length];
        const interval = def.personality === 'hothead' ? def.attackInterval / 1.25 : def.attackInterval;
        const evo = getCompanionEvolutionStage(st.level);
        return {
          id: def.id,
          name: def.name,
          personality: def.personality,
          offsetX: offset.x,
          offsetY: offset.y,
          attackInterval: Number(interval.toFixed(3)),
          attackTimer: prevCompTimers.get(id) ?? 0.3 + idx * 0.15,
          damageMultiplier: getScaledBonus(def.baseDamageMult, st.level) * evo.damageMult,
          projectileColor: def.projectileColor,
          bodyColor: def.bodyColor,
          spriteAsset: def.spriteAsset,
        };
      })
      .filter((c) => c !== null) as CompanionRuntime[];
  }

  private getFrontAliveMonster(): MonsterEntity | null {
    let closest: MonsterEntity | null = null;
    for (const m of this.monsters) {
      if (!m.alive) continue;
      if (!closest || m.x < closest.x) closest = m;
    }
    return closest;
  }

  private triggerCompanionRaceUltimates(): void {
    const counts: Record<string, number> = {};
    for (const id of this.collection.equippedCompanions) {
      const def = COMPANION_CATALOG.find((c) => c.id === id);
      if (def) counts[def.race] = (counts[def.race] || 0) + 1;
    }
    const targets = this.monsters.filter((m) => m.alive && m.x <= ATTACK_RANGE_MAX_X);
    if (targets.length === 0) return;

    if ((counts.bird || 0) >= 3) {
      const dmg = this.stats.atk.mul(4.5).floor().max(1);
      for (const m of targets) this.applyDamageToMonster(m, dmg, true, 'barrage');
      this.events.emit('relicProc', {
        kind: 'legion_ult',
        label: '🔥 百鸟朝凤!',
        targets: targets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
      });
    }
    if ((counts.dragon || 0) >= 3) {
      const dmg = this.stats.atk.mul(5.5).floor().max(1);
      for (const m of targets) {
        m.burnTimer = Math.max(m.burnTimer ?? 0, 4.0);
        this.applyDamageToMonster(m, dmg, true, 'barrage');
      }
      this.events.emit('relicProc', {
        kind: 'legion_ult',
        label: '🐲 三龙吐息!',
        targets: targets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
      });
    }
    if ((counts.spirit || 0) >= 3) {
      const dmg = this.stats.atk.mul(4.0).floor().max(1);
      for (const m of targets) {
        m.slowTimer = Math.max(m.slowTimer, 4.0);
        this.applyDamageToMonster(m, dmg, false, 'barrage');
      }
      this.events.emit('relicProc', {
        kind: 'legion_ult',
        label: '⏳ 时空静滞!',
        targets: targets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
      });
    }
  }

  private fireHeroProjectile(target: MonsterEntity): void {
    const isCrit = Math.random() < this.getEffectiveCritRate();
    const variance = 0.95 + Math.random() * 0.1;
    const mult = (isCrit ? this.stats.critDmg : 1) * variance;
    const damage = this.stats.atk.mul(mult).floor().max(1);
    const slimeDef = this.meta.getActiveSlimeDef();
    const weaponDef = WEAPON_CATALOG.find((w) => w.id === this.collection.equippedWeaponId);
    const isDoubleShot = Math.random() < this.stats.advanced.doubleShotChance + this.bonuses.doubleShotAdd;
    const shots = isDoubleShot ? 2 : 1;

    for (let s = 0; s < shots; s++) {
      this.projectiles.push({
        id: this.nextEntityId++,
        source: 'hero',
        x: HERO_X + 34 - s * 14,
        y: GROUND_Y - 26 - s * 8,
        targetId: target.id,
        speed: 650 + s * 30,
        color: this.rageTimer > 0 ? 0xf43f5e : isCrit ? 0xfacc15 : slimeDef.auraColor,
        damage,
        isCrit,
        template: weaponDef?.projectileTemplate,
      });
    }

    this.events.emit('heroAttacked', {
      isCrit,
      projectileTemplate: weaponDef?.projectileTemplate,
      isDoubleShot,
    });

    // 装备传奇词条【偷天换日】：暴击 5% 掉 1 钻（每波上限 3 颗）
    if (isCrit && this.bonuses.affixSummary.hasStealGem && this.waveGemsStolen < 3 && Math.random() < 0.05) {
      this.waveGemsStolen += 1;
      this.gems += 1;
    }

    // 进阶「连击余震」：每累计 5 次普攻在目标处引爆范围果冻溅射
    const blast = this.stats.advanced.comboBlastMult;
    if (blast > 0 && (this.heroAttackCount + 1) % 5 === 0) {
      const splash = this.stats.atk.mul(blast).floor().max(1);
      for (const m of this.monsters.filter((x) => x.alive && Math.abs(x.x - target.x) <= 90)) {
        this.applyDamageToMonster(m, splash, false, 'hero');
      }
    }

    // 遗物流派机制①：硬币流（装备硬币槽遗物，每 4 次普攻抛射 3 枚高伤追踪金币炮弹）
    this.heroAttackCount += 1;
    if (this.endgame.equippedRelics.coin && this.heroAttackCount % 4 === 0) {
      const coinCount = this.stats.advanced.doubleShotChance > 0 && Math.random() < this.stats.advanced.doubleShotChance ? 4 : 3;
      for (let i = 0; i < coinCount; i++) {
        this.projectiles.push({
          id: this.nextEntityId++,
          source: 'barrage',
          x: HERO_X + 20 - i * 14,
          y: GROUND_Y - 46 - i * 10,
          targetId: target.id,
          speed: 740 + i * 35,
          color: 0xfacc15,
          damage: this.stats.atk.mul(1.35).floor().max(1),
          isCrit: true,
        });
      }
      this.events.emit('relicProc', {
        kind: 'coin_volley',
        label: '🪙 黄金连射!',
        targets: [{ id: target.id, x: target.x, y: target.y }],
      });
    }
  }

  private fireCompanionProjectile(comp: CompanionRuntime, target: MonsterEntity): void {
    // 同伴协同：按继承比例（最高 50%）把暴击率从 80% 提升至 100% 主角暴击率；抢镜王额外 +25%
    const inherit = this.stats.advanced.companionCritInherit;
    const heroRate = this.getEffectiveCritRate();
    const critChance = Math.min(
      1,
      heroRate * (0.8 + 0.4 * inherit) + (comp.personality === 'spotlight' ? 0.25 : 0)
    );
    const isCrit = Math.random() < critChance;
    const variance = 0.94 + Math.random() * 0.12;
    const mult = comp.damageMultiplier * (isCrit ? this.stats.critDmg : 1) * variance;
    const damage = this.stats.atk.mul(mult).floor().max(1);

    this.projectiles.push({
      id: this.nextEntityId++,
      source: comp.id,
      x: HERO_X + comp.offsetX + 18,
      y: GROUND_Y + comp.offsetY,
      targetId: target.id,
      speed: 680,
      color: comp.projectileColor,
      damage,
      isCrit,
    });

    this.events.emit('companionAttacked', { id: comp.id });

    // 遗物流派机制②：同伴闪电流（装备小鸡雕像或羽毛槽遗物，同伴每攻击 3 次劈下额外连锁天雷）
    this.companionAttackCount += 1;
    if (
      (this.endgame.equippedRelics.statue === 'rel_stat_comp' || Boolean(this.endgame.equippedRelics.feather)) &&
      this.companionAttackCount % 3 === 0
    ) {
      const boltDmg = this.stats.atk.mul(1.85).floor().max(1);
      this.applyDamageToMonster(target, boltDmg, true, comp.id);
      this.events.emit('relicProc', {
        kind: 'companion_lightning',
        label: '⚡ 同伴天雷!',
        targets: [{ id: target.id, x: target.x, y: target.y }],
      });
    }
  }

  private updateProjectiles(dt: number): void {
    const remaining: ProjectileEntity[] = [];
    for (const p of this.projectiles) {
      let target = this.monsters.find((m) => m.id === p.targetId && m.alive);
      if (!target) target = this.getFrontAliveMonster() ?? undefined;
      if (!target) continue;

      const dx = target.x - p.x;
      const dy = target.y - (target.isBoss ? 52 : 30) - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;

      if (dist <= step + 18) {
        this.applyDamageToMonster(target, p.damage, p.isCrit, p.source);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
        p.targetId = target.id;
        remaining.push(p);
      }
    }
    this.projectiles = remaining;
  }

  private applyDamageToMonster(
    target: MonsterEntity,
    damage: BigNumber,
    isCrit: boolean,
    source: 'hero' | CompanionId | SkillId | 'slime_ult'
  ): void {
    if (!target.alive) return;
    const end = this.endgame.getMultipliers();
    let finalDmg = damage;
    const isSkillSource =
      source === 'barrage' || source === 'slime_ult' || SKILL_CATALOG.some((s) => s.id === source);
    if (isSkillSource) {
      finalDmg = finalDmg.mul(end.skillDmgMult + this.bonuses.skillDmgAdd);
    } else if (source !== 'hero') {
      finalDmg = finalDmg.mul(end.compDmgMult + this.bonuses.compDmgAdd);
    }
    // 乘区 5：Boss 增伤全部并入同一加法池
    if (target.isBoss) {
      const shopBadges = this.shop.getPermBadgeBonuses();
      finalDmg = finalDmg.mul(
        end.bossDmgMult + shopBadges.bossDmg + this.bonuses.bossDmgAdd + this.stats.advanced.bossDmgBonus
      );
    }
    if (target.armorBreakTimer && target.armorBreakTimer > 0 && target.armorBreakBonus) {
      finalDmg = finalDmg.mul(1 + target.armorBreakBonus);
    }
    finalDmg = finalDmg.floor().max(1);

    target.hp = target.hp.sub(finalDmg).max(BigNumber.ZERO);
    target.hitFlashTimer = 0.095;
    target.knockbackOffset = isCrit ? 14 : 7;
    const damageBucket: DamageBucket =
      source === 'hero'
        ? 'hero'
        : source === 'slime_ult'
          ? 'slime_ult'
          : isSkillSource
            ? 'skill'
            : 'companion';
    this.analytics.recordDamage(damageBucket, finalDmg);

    // 遗物流派机制⑤：元素共鸣流（装备魔典槽遗物，毒与冰霜减速叠加时引爆额外最大生命百分比伤害）
    if (
      target.hp.gt(0) &&
      this.endgame.equippedRelics.book &&
      this.bookResonanceCooldown <= 0 &&
      target.poison &&
      target.slowTimer > 0
    ) {
      this.bookResonanceCooldown = 3;
      const pctCap = target.isBoss ? 0.02 : 0.06;
      const resDmg = target.maxHp.mul(pctCap).max(this.stats.atk.mul(1.8)).floor().max(1);
      target.hp = target.hp.sub(resDmg).max(BigNumber.ZERO);
      this.analytics.recordDamage('relic', resDmg);
      this.achievements.recordSingleHit(finalDmg);
    this.events.emit('damageDealt', {
        targetId: target.id,
        x: target.x,
        y: target.y - (target.isBoss ? 104 : 70),
        damage: resDmg,
        isCrit: true,
        source: 'barrage',
      });
      this.events.emit('relicProc', {
        kind: 'element_resonance',
        label: '📗 元素共鸣!',
        targets: [{ id: target.id, x: target.x, y: target.y }],
      });
    }

    // 遗物流派机制⑦：屠王斩杀流（装备圣杯槽遗物，Boss 血量低于 25% 降下裁决雷击，每只 Boss 触发 1 次）
    if (
      target.hp.gt(0) &&
      target.isBoss &&
      !target.executedByChalice &&
      this.endgame.equippedRelics.chalice &&
      target.hp.lte(target.maxHp.mul(0.25))
    ) {
      target.executedByChalice = true;
      const execDmg = this.stats.atk.mul(4.5 * (1 + this.stats.advanced.bossDmgBonus)).floor().max(1);
      target.hp = target.hp.sub(execDmg).max(BigNumber.ZERO);
      this.achievements.recordSingleHit(finalDmg);
    this.events.emit('damageDealt', {
        targetId: target.id,
        x: target.x,
        y: target.y - 110,
        damage: execDmg,
        isCrit: true,
        source: 'barrage',
      });
      this.events.emit('relicProc', {
        kind: 'boss_execute',
        label: '⚖️ 屠王裁决!',
        targets: [{ id: target.id, x: target.x, y: target.y }],
      });
    }

    if (this.activeDungeon) {
      this.activeDungeon.damageDealtTotal = this.activeDungeon.damageDealtTotal.add(finalDmg);
    }

    this.achievements.recordSingleHit(finalDmg);
    this.events.emit('damageDealt', {
      targetId: target.id,
      x: target.x,
      y: target.y - (target.isBoss ? 88 : 54),
      damage: finalDmg,
      isCrit,
      source,
    });

    if (target.hp.lte(0)) {
      target.alive = false;
      if (this.bonuses.affixSummary.hasCorpseExplode) {
        const boom = this.stats.atk.mul(1.2).floor().max(1);
        for (const m of this.monsters) {
          if (m.alive && Math.abs(m.x - target.x) <= 80) {
            m.hp = m.hp.sub(boom).max(BigNumber.ZERO);
            m.hitFlashTimer = 0.095;
            if (m.hp.lte(0)) {
              m.alive = false;
              if (!this.activeDungeon) this.gold = this.gold.add(m.goldDrop);
            }
          }
        }
      }
      if (!this.activeDungeon) {
        const bless = this.meta.getBlessingMultipliers(this.shop.privileges.permanentBlessings);
        const feverMult = this.feverTimer > 0 ? 2 : 1;
        const goldPool = end.goldMult + this.bonuses.goldAdd + this.stats.advanced.treasureGoldBonus;
        const goldGain = target.goldDrop.mul(bless.goldMult * goldPool * feverMult).floor().max(1);
        this.gold = this.gold.add(goldGain);
        if (target.gemDrop > 0) {
          this.gems += target.gemDrop;
          if (target.isBoss) {
            this.meta.crystals += 12 + Math.floor(this.stageIndex / 2) * 3;
          }
        }
        this.quests.record('KILL_MONSTERS', 1);
        this.achievements.increment('kills', 1);
        if (target.isBoss) {
          this.achievements.increment('bossKills', 1);
          if (this.phase === 'BOSS_FIGHT' && this.bossTimer <= 3) {
            this.achievements.increment('clutchBossKills', 1);
          }
        }
      }
      this.events.emit('monsterKilled', {
        id: target.id,
        x: target.x,
        y: target.y - (target.isBoss ? 44 : 26),
        isBoss: target.isBoss,
        goldDrop: target.goldDrop,
        gemDrop: target.gemDrop,
      });
    }
  }

  private damageHero(amount: BigNumber): void {
    if (this.invincibleTimer > 0) return;
    const end = this.endgame.getMultipliers();
    const dodge = Math.min(0.3, this.bonuses.affixSummary.dodgeAdd);
    if (dodge > 0 && Math.random() < dodge) return;
    const reduce = Math.min(0.6, end.dmgReduceAdd + this.bonuses.dmgReduceAdd);
    const actual = amount.mul(1 - reduce).floor().max(1);

    const next = this.heroHp.sub(actual);
    if (next.lte(0) && this.bonuses.affixSummary.hasUnyieldingWall && !this.unyieldingUsedThisWave) {
      // 【不屈壁垒】致命伤保留 1 点血并获 2 秒无敌（每波 1 次）
      this.unyieldingUsedThisWave = true;
      this.heroHp = BigNumber.from(1);
      this.invincibleTimer = 2.0;
    } else {
      this.heroHp = next.max(BigNumber.ZERO);
    }
    this.events.emit('heroDamaged', { amount: actual });

    // 遗物流派机制④：狂战反击流（装备项链槽遗物，受击或血量 < 50% 生成护盾回复并释放全屏反击震荡波）
    if (
      this.endgame.equippedRelics.necklace &&
      this.necklaceCounterCooldown <= 0 &&
      (this.heroHp.lte(this.stats.maxHp.mul(0.5)) || actual.gt(0))
    ) {
      this.necklaceCounterCooldown = 5;
      this.heroHp = this.heroHp.add(this.stats.maxHp.mul(0.15)).min(this.stats.maxHp);
      const waveDmg = this.stats.atk.mul(1.6).floor().max(1);
      const targets = this.monsters.filter((m) => m.alive);
      for (const m of targets) {
        this.applyDamageToMonster(m, waveDmg, false, 'hero');
      }
      if (targets.length > 0) {
        this.events.emit('relicProc', {
          kind: 'counter_wave',
          label: '📿 狂战反击!',
          targets: targets.map((m) => ({ id: m.id, x: m.x, y: m.y })),
        });
      }
    }
  }

  private onWaveCleared(): void {
    this.projectiles = [];

    if (this.phase === 'DUNGEON_FIGHT' && this.activeDungeon) {
      if (this.activeDungeon.wave < this.activeDungeon.totalWaves) {
        this.activeDungeon.wave += 1;
        this.spawnDungeonWave();
      } else {
        this.finishDungeon(true);
      }
      return;
    }

    if (this.phase === 'BOSS_FIGHT') {
      const clearedLabel = getStageMeta(this.stageIndex).label;
      const bossStats = getMonsterStats(this.stageIndex, true);
      const prevMaxStage = this.maxStageReached;
      this.stageIndex += 1;
      this.maxStageReached = Math.max(this.maxStageReached, this.stageIndex);
      if (this.grantLegionRewards()) this.recomputeStats();
      this.waveIndex = 1;
      this.isLooping = false;
      this.heroHp = this.stats.maxHp;
      this.quests.record('REACH_STAGE', this.stageIndex);
      this.events.emit('stageCleared', {
        stageLabel: clearedLabel,
        gemReward: bossStats.gemDrop,
      });
      const newlyUnlocked = getNewlyUnlockedFeatures(prevMaxStage, this.maxStageReached);
      if (newlyUnlocked.length > 0) {
        this.events.emit('featureUnlocked', { features: newlyUnlocked });
      }
      this.syncAchievements();
      this.startMarch(false);
      return;
    }

    if (this.isLooping) {
      this.waveIndex = (this.waveIndex % WAVES_PER_STAGE) + 1;
      this.startMarch(false);
      return;
    }

    if (this.waveIndex < WAVES_PER_STAGE) {
      this.waveIndex += 1;
      this.startMarch(false);
    } else {
      this.startBossFight();
    }
  }

  private startMarch(resetHp: boolean): void {
    this.phase = 'MARCHING';
    this.marchTimer = MARCH_DURATION_SEC;
    this.monsters = [];
    this.projectiles = [];
    if (resetHp) this.heroHp = this.stats.maxHp;
  }

  private spawnNextWave(): void {
    this.phase = 'FIGHTING';
    this.waveGemsStolen = 0;
    this.unyieldingUsedThisWave = false;
    this.heroAttackTimer = 0.08;
    const metaStage = getStageMeta(this.stageIndex);
    const stats = getMonsterStats(this.stageIndex, false);
    const count = 3 + Math.floor(Math.random() * 3); // 每波随机 3~5 只，错落有致

    const themePrimary: Record<string, MonsterSpecies> = {
      'emerald-forest': 'goblin',
      'magma-cavern': 'magma',
      'shadow-ruins': 'shadow',
      'frost-peak': 'frost',
    };
    const allSpecies: MonsterSpecies[] = ['goblin', 'magma', 'shadow', 'frost'];
    const mainSpecies = themePrimary[metaStage.theme.id] ?? 'goblin';

    this.monsters = [];
    for (let i = 0; i < count; i++) {
      const color = metaStage.theme.monsterColors[(this.waveIndex + i) % metaStage.theme.monsterColors.length];
      // 14% 概率刷出闪光精英怪或黄金财宝怪，制造每波惊喜
      const roll = Math.random();
      let variant: MonsterVariant = 'normal';
      const specialBonus = this.stats.advanced.specialMonsterRateBonus;
      if (roll < 0.06 + specialBonus * 0.4) variant = 'golden';
      else if (roll < 0.15 + specialBonus) variant = 'elite';

      // 25% 概率混入其他物种游荡怪，打破单一感
      const species =
        Math.random() < 0.25 ? allSpecies[Math.floor(Math.random() * allSpecies.length)] : mainSpecies;

      const scaleFactor =
        variant === 'elite'
          ? 1.32
          : variant === 'golden'
            ? 0.92
            : 0.82 + Math.random() * 0.42;

      const hpMult = variant === 'elite' ? 2.1 : variant === 'golden' ? 0.65 : 0.88 + Math.random() * 0.24;
      const goldMult = variant === 'golden' ? 8 : variant === 'elite' ? 3.5 : 1;

      this.monsters.push({
        id: this.nextEntityId++,
        isBoss: false,
        variant,
        species,
        scaleFactor,
        moveSpeedMult: 0.85 + Math.random() * 0.35,
        name:
          variant === 'golden'
            ? '黄金财宝怪'
            : variant === 'elite'
              ? '闪光精英怪'
              : `${metaStage.theme.name}小怪`,
        color,
        x: 435 + i * (32 + Math.random() * 14),
        y: GROUND_Y + (Math.random() - 0.5) * 22,
        hp: stats.maxHp.mul(hpMult).floor().max(1),
        maxHp: stats.maxHp.mul(hpMult).floor().max(1),
        atk: stats.atk.mul(variant === 'elite' ? 1.35 : 1).floor().max(1),
        goldDrop: stats.goldDrop.mul(goldMult).floor().max(1),
        gemDrop: variant === 'elite' ? 15 : variant === 'golden' ? 20 : 0,
        attackCooldown: 0.65 + Math.random() * 0.5,
        attackAnimTimer: 0,
        hitFlashTimer: 0,
        knockbackOffset: 0,
        slowTimer: 0,
        isMoving: true,
        alive: true,
      });
    }

    // 随机奇遇事件（每 4 波左右触发一次惊喜）
    this.wavesSinceEncounter += 1;
    if (this.wavesSinceEncounter >= 4 && Math.random() < 0.55) {
      this.wavesSinceEncounter = 0;
      this.triggerRandomEncounter();
    }
  }

  private triggerRandomEncounter(): void {
    const roll = Math.random();
    if (roll < 0.36) {
      this.feverTimer = 8.0;
      this.events.emit('randomEncounter', {
        kind: 'fever',
        title: '🌈 奇遇 · 狂热时刻！攻速+40% 金币翻倍',
        targets: [],
      });
    } else if (roll < 0.7) {
      const bonusGems = 35 + Math.floor(this.stageIndex * 2);
      const bonusCrystals = 8 + Math.floor(this.stageIndex / 2);
      this.gems += bonusGems;
      this.meta.crystals += bonusCrystals;
      this.events.emit('randomEncounter', {
        kind: 'airdrop',
        title: `🎁 奇遇空投！+${bonusGems} 钻石  +${bonusCrystals} 水晶`,
        targets: [],
      });
    } else {
      const alive = this.monsters.filter((m) => m.alive && m.x <= ATTACK_RANGE_MAX_X);
      if (alive.length === 0) return;
      for (const m of alive) {
        this.applyDamageToMonster(m, this.stats.atk.mul(2.4).floor().max(1), true, 'lightning');
      }
      this.events.emit('randomEncounter', {
        kind: 'sky_thunder',
        title: '⚡ 奇遇 · 晴空天雷助阵！',
        targets: alive.map((m) => ({ id: m.id, x: m.x, y: m.y })),
      });
    }
  }

  private startBossFight(): void {
    this.phase = 'BOSS_FIGHT';
    this.bossTimer = BOSS_TIME_LIMIT_SEC + this.stats.advanced.bossTimeBonusSec;
    this.unyieldingUsedThisWave = false;
    this.heroAttackTimer = 0.12;
    const metaStage = getStageMeta(this.stageIndex);
    const stats = getMonsterStats(this.stageIndex, true);

    this.monsters = [
      {
        id: this.nextEntityId++,
        isBoss: true,
        variant: 'normal',
        species: 'goblin',
        scaleFactor: 1,
        moveSpeedMult: 1,
        name: metaStage.theme.bossName,
        color: metaStage.theme.bossColor,
        x: 445,
        y: GROUND_Y + 6,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        atk: stats.atk,
        goldDrop: stats.goldDrop,
        gemDrop: stats.gemDrop,
        attackCooldown: 0.9,
        attackAnimTimer: 0,
        hitFlashTimer: 0,
        knockbackOffset: 0,
        slowTimer: 0,
        isMoving: true,
        alive: true,
      },
    ];

    this.events.emit('bossWarning', {
      bossName: metaStage.theme.bossName,
      stageLabel: metaStage.label,
    });
  }

  private handleBossFailure(reason: 'TIMEOUT' | 'DEFEATED'): void {
    this.isLooping = true;
    this.waveIndex = 1;
    this.heroHp = this.stats.maxHp;
    this.events.emit('bossFailed', { reason });
    this.startMarch(true);
  }

  private handleHeroDefeated(): void {
    if (this.phase === 'DUNGEON_FIGHT') {
      this.finishDungeon(false);
      return;
    }
    if (this.phase === 'BOSS_FIGHT') {
      this.handleBossFailure('DEFEATED');
    } else {
      this.isLooping = true;
      this.startMarch(true);
    }
  }
}
