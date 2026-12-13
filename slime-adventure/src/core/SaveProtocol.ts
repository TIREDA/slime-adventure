import { BigNumber, BigNumberJSON } from './BigNumber';
import { CollectionSaveData } from './CollectionSystem';
import { EndgameSaveData } from './EndgameSystem';
import { StatLevels, createInitialStatLevels } from './GrowthSystem';
import { MetaSaveData } from './MetaProgressSystem';
import { QuestSaveData } from './QuestSystem';
import { getMonsterStats } from '../data/stages';

export interface OfflineRewardInfo {
  minutes: number;
  gold: BigNumber;
}

export interface SaveDataV4 {
  version: 4;
  savedAt: number;
  stageIndex: number;
  isLooping: boolean;
  gold: BigNumberJSON;
  gems: number;
  statLevels: StatLevels;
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
  statLevels: StatLevels;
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
  statLevels: StatLevels;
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
  statLevels: StatLevels;
}

export type AnySaveData = SaveDataV1 | SaveDataV2 | SaveDataV3 | SaveDataV4;

export interface ParsedSaveState {
  stageIndex: number;
  isLooping: boolean;
  gold: BigNumber;
  gems: number;
  statLevels: StatLevels;
  collection: CollectionSaveData | null;
  quests: QuestSaveData | null;
  meta: MetaSaveData | null;
  endgame: EndgameSaveData | null;
  offlineReward: OfflineRewardInfo | null;
}

export function computeOfflineReward(stageIndex: number, savedAt: number, now = Date.now()): OfflineRewardInfo | null {
  if (!savedAt || savedAt <= 0) return null;
  const diffMinutes = Math.floor((now - savedAt) / 60_000);
  if (diffMinutes < 1) return null;
  const cappedMin = Math.min(480, diffMinutes);
  const monsterGold = getMonsterStats(stageIndex, false).goldDrop;
  const rewardGold = monsterGold.mul(14 * 0.8 * cappedMin).floor().max(1);
  return { minutes: cappedMin, gold: rewardGold };
}

export function parseSaveData(initialSave?: AnySaveData | null, now = Date.now()): ParsedSaveState | null {
  if (
    !initialSave ||
    (initialSave.version !== 1 &&
      initialSave.version !== 2 &&
      initialSave.version !== 3 &&
      initialSave.version !== 4)
  ) {
    return null;
  }

  const stageIndex = Math.max(1, initialSave.stageIndex || 1);
  const hasV2 = initialSave.version === 2 || initialSave.version === 3 || initialSave.version === 4;
  const hasV3 = initialSave.version === 3 || initialSave.version === 4;

  return {
    stageIndex,
    isLooping: Boolean(initialSave.isLooping),
    gold: BigNumber.from(initialSave.gold),
    gems: Math.max(0, Math.floor(initialSave.gems || 0)),
    statLevels: { ...createInitialStatLevels(), ...initialSave.statLevels },
    collection: hasV2 ? initialSave.collection : null,
    quests: hasV2 ? initialSave.quests : null,
    meta: hasV3 ? initialSave.meta : null,
    endgame: initialSave.version === 4 ? initialSave.endgame : null,
    offlineReward: computeOfflineReward(stageIndex, initialSave.savedAt, now),
  };
}
