import { CompanionId, SkillId } from '../data/catalog';
import { SlimeId } from '../data/slimes';
import { RelicSlotId } from './EndgameSystem';

export interface BuildLoadout {
  name: string;
  savedAt: number;
  weaponId: string | null;
  armorId: string | null;
  skillIds: SkillId[];
  companionIds: CompanionId[];
  activeSlimeId: SlimeId;
  assists: [SlimeId | null, SlimeId | null];
  relicIds: Partial<Record<RelicSlotId, string>>;
  traitPresetIndex: 0 | 1;
}

export interface LoadoutSaveData {
  activeIndex: 0 | 1 | 2;
  slots: [BuildLoadout | null, BuildLoadout | null, BuildLoadout | null];
}

export interface IdleOptionsSaveData {
  autoRetryBoss: boolean;
}

export const LOADOUT_DEFAULT_NAMES: [string, string, string] = ['推关爆发', '副本清杂', '魔塔续航'];

export const LOADOUT_UNLOCK_STAGES: [number, number, number] = [10, 10, 20]; // 1-10 解锁前两套，2-10 解锁第三套

export class LoadoutSystem {
  public activeIndex: 0 | 1 | 2 = 0;
  public slots: [BuildLoadout | null, BuildLoadout | null, BuildLoadout | null] = [null, null, null];

  constructor(saved?: LoadoutSaveData | null) {
    if (saved && Array.isArray(saved.slots)) {
      if (saved.activeIndex === 0 || saved.activeIndex === 1 || saved.activeIndex === 2) {
        this.activeIndex = saved.activeIndex;
      }
      for (let i = 0; i < 3; i++) {
        const raw = saved.slots[i];
        if (raw && typeof raw === 'object') {
          this.slots[i] = {
            name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 10) : LOADOUT_DEFAULT_NAMES[i],
            savedAt: Number.isFinite(raw.savedAt) ? raw.savedAt : Date.now(),
            weaponId: raw.weaponId ?? null,
            armorId: raw.armorId ?? null,
            skillIds: Array.isArray(raw.skillIds) ? [...raw.skillIds] : [],
            companionIds: Array.isArray(raw.companionIds) ? [...raw.companionIds] : [],
            activeSlimeId: raw.activeSlimeId ?? 'emerald',
            assists: [raw.assists?.[0] ?? null, raw.assists?.[1] ?? null],
            relicIds: { ...(raw.relicIds ?? {}) },
            traitPresetIndex: raw.traitPresetIndex === 1 ? 1 : 0,
          };
        }
      }
    }
  }

  public isSlotUnlocked(index: 0 | 1 | 2, maxStageReached: number): boolean {
    return maxStageReached >= LOADOUT_UNLOCK_STAGES[index];
  }

  public getUnlockHint(index: 0 | 1 | 2): string {
    return index === 2 ? '通关 2-10 解锁方案 3' : '通关 1-10 解锁一键配装预设';
  }

  public saveSlot(index: 0 | 1 | 2, data: Omit<BuildLoadout, 'name' | 'savedAt'>, name?: string): BuildLoadout {
    const existingName = this.slots[index]?.name ?? LOADOUT_DEFAULT_NAMES[index];
    const loadout: BuildLoadout = {
      name: name?.trim() ? name.trim().slice(0, 10) : existingName,
      savedAt: Date.now(),
      weaponId: data.weaponId,
      armorId: data.armorId,
      skillIds: [...data.skillIds],
      companionIds: [...data.companionIds],
      activeSlimeId: data.activeSlimeId,
      assists: [data.assists[0], data.assists[1]],
      relicIds: { ...data.relicIds },
      traitPresetIndex: data.traitPresetIndex,
    };
    this.slots[index] = loadout;
    this.activeIndex = index;
    return loadout;
  }

  public exportSave(): LoadoutSaveData {
    return {
      activeIndex: this.activeIndex,
      slots: [
        this.slots[0] ? { ...this.slots[0], skillIds: [...this.slots[0].skillIds], companionIds: [...this.slots[0].companionIds], assists: [...this.slots[0].assists] as [SlimeId | null, SlimeId | null], relicIds: { ...this.slots[0].relicIds } } : null,
        this.slots[1] ? { ...this.slots[1], skillIds: [...this.slots[1].skillIds], companionIds: [...this.slots[1].companionIds], assists: [...this.slots[1].assists] as [SlimeId | null, SlimeId | null], relicIds: { ...this.slots[1].relicIds } } : null,
        this.slots[2] ? { ...this.slots[2], skillIds: [...this.slots[2].skillIds], companionIds: [...this.slots[2].companionIds], assists: [...this.slots[2].assists] as [SlimeId | null, SlimeId | null], relicIds: { ...this.slots[2].relicIds } } : null,
      ],
    };
  }
}
