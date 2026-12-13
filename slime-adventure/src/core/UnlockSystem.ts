export type FeatureId =
  | 'gacha'
  | 'shop'
  | 'achievements'
  | 'dungeons'
  | 'relics'
  | 'advancedGrowth'
  | 'towerAndEvents'
  | 'slimeAssist1'
  | 'slimeAssist2';

export interface FeatureUnlockRule {
  id: FeatureId;
  name: string;
  /** 解锁所需的最高关卡序号（1-1 为 1，1-3 为 3，1-10 为 10，2-3 为 13，通关 2-10 进入 3-1 为 21） */
  requiredStage: number;
  requiredLabel: string;
  hint: string;
}

export const FEATURE_UNLOCK_RULES: Record<FeatureId, FeatureUnlockRule> = {
  gacha: {
    id: 'gacha',
    name: '三池召唤',
    requiredStage: 3,
    requiredLabel: '1-3',
    hint: '到达 1-3 解锁【三池召唤】',
  },
  shop: {
    id: 'shop',
    name: '冒险商城',
    requiredStage: 5,
    requiredLabel: '1-5',
    hint: '到达 1-5 解锁【冒险商城】',
  },
  achievements: {
    id: 'achievements',
    name: '成就殿堂',
    requiredStage: 5,
    requiredLabel: '1-5',
    hint: '到达 1-5 解锁【成就殿堂】',
  },
  dungeons: {
    id: 'dungeons',
    name: '日常副本',
    requiredStage: 10,
    requiredLabel: '1-10',
    hint: '到达 1-10 解锁【日常副本】',
  },
  slimeAssist1: {
    id: 'slimeAssist1',
    name: '史莱姆助战位 1',
    requiredStage: 11,
    requiredLabel: '通关 1-10',
    hint: '通关 1-10 解锁【史莱姆助战位 1】',
  },
  relics: {
    id: 'relics',
    name: '遗物 / 挖矿 / 村落',
    requiredStage: 13,
    requiredLabel: '2-3',
    hint: '到达 2-3 解锁【遗物、挖矿与战利品村落】',
  },
  advancedGrowth: {
    id: 'advancedGrowth',
    name: '进阶成长与特性洗练',
    requiredStage: 21,
    requiredLabel: '通关 2-10',
    hint: '通关 2-10（到达 3-1）解锁【进阶成长与特性洗练】',
  },
  towerAndEvents: {
    id: 'towerAndEvents',
    name: '无尽魔塔与周期活动',
    requiredStage: 25,
    requiredLabel: '3-5',
    hint: '到达 3-5 解锁【无尽魔塔与周期活动】',
  },
  slimeAssist2: {
    id: 'slimeAssist2',
    name: '史莱姆助战位 2',
    requiredStage: 31,
    requiredLabel: '通关 3-10',
    hint: '通关 3-10（到达 4-1）解锁【史莱姆助战位 2】',
  },
};

export function getFeatureRule(id: FeatureId): FeatureUnlockRule {
  return FEATURE_UNLOCK_RULES[id];
}

export function isFeatureUnlocked(id: FeatureId, maxStageReached: number): boolean {
  return maxStageReached >= FEATURE_UNLOCK_RULES[id].requiredStage;
}

export function getNewlyUnlockedFeatures(prevMaxStage: number, nextMaxStage: number): FeatureUnlockRule[] {
  if (nextMaxStage <= prevMaxStage) return [];
  return Object.values(FEATURE_UNLOCK_RULES).filter(
    (rule) => rule.requiredStage > prevMaxStage && rule.requiredStage <= nextMaxStage
  );
}
