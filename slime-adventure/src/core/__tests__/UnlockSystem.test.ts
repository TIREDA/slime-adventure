import { describe, expect, it } from 'vitest';
import { getNewlyUnlockedFeatures, isFeatureUnlocked } from '../UnlockSystem';

describe('UnlockSystem 新手渐进解锁漏斗', () => {
  it('按铁律 3 里程碑精准控制各功能解锁边界', () => {
    expect(isFeatureUnlocked('gacha', 2)).toBe(false);
    expect(isFeatureUnlocked('gacha', 3)).toBe(true);

    expect(isFeatureUnlocked('shop', 4)).toBe(false);
    expect(isFeatureUnlocked('shop', 5)).toBe(true);

    expect(isFeatureUnlocked('dungeons', 9)).toBe(false);
    expect(isFeatureUnlocked('dungeons', 10)).toBe(true);

    expect(isFeatureUnlocked('relics', 12)).toBe(false);
    expect(isFeatureUnlocked('relics', 13)).toBe(true);

    expect(isFeatureUnlocked('advancedGrowth', 20)).toBe(false);
    expect(isFeatureUnlocked('advancedGrowth', 21)).toBe(true);

    expect(isFeatureUnlocked('towerAndEvents', 24)).toBe(false);
    expect(isFeatureUnlocked('towerAndEvents', 25)).toBe(true);

    expect(isFeatureUnlocked('slimeAssist2', 30)).toBe(false);
    expect(isFeatureUnlocked('slimeAssist2', 31)).toBe(true);
  });

  it('跨过关卡里程碑时能准确返回新解锁列表', () => {
    expect(getNewlyUnlockedFeatures(1, 2)).toHaveLength(0);
    expect(getNewlyUnlockedFeatures(2, 3).map((r) => r.id)).toEqual(['gacha']);
    expect(getNewlyUnlockedFeatures(1, 13).map((r) => r.id)).toEqual(['gacha', 'shop', 'achievements', 'dungeons', 'slimeAssist1', 'relics']);
    expect(getNewlyUnlockedFeatures(10, 10)).toHaveLength(0);
  });
});
