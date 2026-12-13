import { AchievementSaveData } from './AchievementSystem';
import { BigNumber, BigNumberJSON } from './BigNumber';
import { CollectionSaveData } from './CollectionSystem';
import { EndgameSaveData } from './EndgameSystem';
import { EventSchedulerSaveData } from './EventScheduler';
import { StatLevels, createInitialStatLevels } from './GrowthSystem';
import { IdleOptionsSaveData, LoadoutSaveData } from './LoadoutSystem';
import { MetaSaveData } from './MetaProgressSystem';
import { QuestSaveData } from './QuestSystem';
import { getMonsterStats } from '../data/stages';

export interface OfflineRewardInfo {
  minutes: number;
  gold: BigNumber;
}

export interface ShopSaveData {
  purchaseCounts: Record<string, number>;
  firstDoubleUsed: Record<string, boolean>;
  privileges: {
    permanentBlessings: boolean;
    offlineCap12h: boolean;
    extraDailyKey: boolean;
  };
  monthlyCardDaysLeft: number;
  monthlyCardLastClaimDay: string | null;
  passPremiumUnlocked: boolean;
  passFreeClaimed: number[];
  passPremiumClaimed: number[];
  permStatBadges: Record<string, number>;
  dayOffset: number;
}

export interface SummonPoolMetaSave {
  pityLegend: number;
  pityMythic: number;
  wishlistItemId: string | null;
  lastFreePullDay: string | null;
}

export interface SummonMetaSaveData {
  fastMode: boolean;
  tickets: Record<'equip' | 'skill' | 'companion', number>;
  pools: Record<'equip' | 'skill' | 'companion', SummonPoolMetaSave>;
}

export interface SaveDataV6 {
  version: 6;
  savedAt: number;
  stageIndex: number;
  maxStageReached: number;
  isLooping: boolean;
  gold: BigNumberJSON;
  gems: number;
  statLevels: StatLevels;
  collection: CollectionSaveData;
  quests: QuestSaveData;
  meta: MetaSaveData;
  endgame: EndgameSaveData;
  shop: ShopSaveData | null;
  summon: SummonMetaSaveData | null;
  events?: EventSchedulerSaveData | null;
  achievements?: AchievementSaveData | null;
  loadouts?: LoadoutSaveData | null;
  idleOptions?: IdleOptionsSaveData | null;
}

export interface SaveDataV5 {
  version: 5;
  savedAt: number;
  stageIndex: number;
  maxStageReached: number;
  isLooping: boolean;
  gold: BigNumberJSON;
  gems: number;
  statLevels: Partial<StatLevels>;
  collection: CollectionSaveData;
  quests: QuestSaveData;
  meta: MetaSaveData;
  endgame: EndgameSaveData;
  shop: ShopSaveData | null;
  summon: SummonMetaSaveData | null;
  events?: EventSchedulerSaveData | null;
  achievements?: AchievementSaveData | null;
  loadouts?: LoadoutSaveData | null;
  idleOptions?: IdleOptionsSaveData | null;
}

export interface SaveDataV4 {
  version: 4;
  savedAt: number;
  stageIndex: number;
  isLooping: boolean;
  gold: BigNumberJSON;
  gems: number;
  statLevels: Partial<StatLevels>;
  collection: CollectionSaveData;
  quests: QuestSaveData;
  meta: MetaSaveData;
  endgame: EndgameSaveData;
}

export interface SaveDataV3 {
  version: 3;
  savedAt: number;
  stageIndex: number;
  isLooping: boolean;
  gold: BigNumberJSON;
  gems: number;
  statLevels: Partial<StatLevels>;
  collection: CollectionSaveData;
  quests: QuestSaveData;
  meta: MetaSaveData;
}

export interface SaveDataV2 {
  version: 2;
  savedAt: number;
  stageIndex: number;
  isLooping: boolean;
  gold: BigNumberJSON;
  gems: number;
  statLevels: Partial<StatLevels>;
  collection: CollectionSaveData;
  quests: QuestSaveData;
}

export interface SaveDataV1 {
  version: 1;
  savedAt: number;
  stageIndex: number;
  isLooping: boolean;
  gold: BigNumberJSON;
  gems: number;
  statLevels: Partial<StatLevels>;
}

export type AnySaveData = SaveDataV1 | SaveDataV2 | SaveDataV3 | SaveDataV4 | SaveDataV5 | SaveDataV6;

export interface ParsedSaveState {
  stageIndex: number;
  maxStageReached: number;
  isLooping: boolean;
  gold: BigNumber;
  gems: number;
  statLevels: StatLevels;
  collection: CollectionSaveData | null;
  quests: QuestSaveData | null;
  meta: MetaSaveData | null;
  endgame: EndgameSaveData | null;
  shop: ShopSaveData | null;
  summon: SummonMetaSaveData | null;
  events: EventSchedulerSaveData | null;
  achievements: AchievementSaveData | null;
  loadouts: LoadoutSaveData | null;
  idleOptions: IdleOptionsSaveData | null;
  offlineReward: OfflineRewardInfo | null;
}

export function computeOfflineReward(
  stageIndex: number,
  savedAt: number,
  now = Date.now(),
  maxMinutes = 480
): OfflineRewardInfo | null {
  if (!savedAt || savedAt <= 0) return null;
  const diffMinutes = Math.floor((now - savedAt) / 60_000);
  if (diffMinutes < 1) return null;
  const cappedMin = Math.min(Math.max(1, maxMinutes), diffMinutes);
  const monsterGold = getMonsterStats(stageIndex, false).goldDrop;
  const rewardGold = monsterGold.mul(14 * 0.8 * cappedMin).floor().max(1);
  return { minutes: cappedMin, gold: rewardGold };
}

export function isSupportedSave(value: unknown): value is AnySaveData {
  if (!value || typeof value !== 'object') return false;
  const save = value as Partial<AnySaveData>;
  return [1, 2, 3, 4, 5, 6].includes(save.version ?? 0)
    && Number.isFinite(save.savedAt) && Number.isInteger(save.stageIndex) && (save.stageIndex ?? 0) > 0
    && Number.isFinite(save.gold?.m) && Number.isFinite(save.gold?.e)
    && Number.isFinite(save.gems) && !!save.statLevels && typeof save.statLevels === 'object';
}

export function parseSaveData(initialSave?: AnySaveData | null, now = Date.now()): ParsedSaveState | null {
  if (!isSupportedSave(initialSave)) return null;

  const stageIndex = Math.max(1, initialSave.stageIndex || 1);
  const maxStageReached =
    initialSave.version === 5 || initialSave.version === 6
      ? Math.max(stageIndex, initialSave.maxStageReached || 1)
      : stageIndex;
  const collection = initialSave.version === 1 ? null : initialSave.collection;
  const quests = initialSave.version === 1 ? null : initialSave.quests;
  const meta = initialSave.version === 1 || initialSave.version === 2 ? null : initialSave.meta;
  const endgame =
    initialSave.version === 4 || initialSave.version === 5 || initialSave.version === 6
      ? initialSave.endgame
      : null;
  const shop = initialSave.version === 5 || initialSave.version === 6 ? (initialSave.shop ?? null) : null;
  const summon = initialSave.version === 5 || initialSave.version === 6 ? (initialSave.summon ?? null) : null;
  const events = initialSave.version === 6 ? (initialSave.events ?? null) : null;
  const achievements = initialSave.version === 6 ? (initialSave.achievements ?? null) : null;
  const loadouts = initialSave.version === 6 ? (initialSave.loadouts ?? null) : null;
  const idleOptions = initialSave.version === 6 ? (initialSave.idleOptions ?? null) : null;
  const offlineCapMinutes = shop?.privileges?.offlineCap12h ? 720 : 480;

  return {
    stageIndex,
    maxStageReached,
    isLooping: Boolean(initialSave.isLooping),
    gold: BigNumber.from(initialSave.gold),
    gems: Math.max(0, Math.floor(initialSave.gems || 0)),
    statLevels: { ...createInitialStatLevels(), ...initialSave.statLevels },
    collection,
    quests,
    meta,
    endgame,
    shop,
    summon,
    events,
    achievements,
    loadouts,
    idleOptions,
    offlineReward: computeOfflineReward(stageIndex, initialSave.savedAt, now, offlineCapMinutes),
  };
}
