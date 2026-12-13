import { BLESSING_CATALOG, BlessingId, DUNGEON_CATALOG, DungeonId } from '../data/dungeons';
import { SLIME_CATALOG, SlimeDef, SlimeId, getSlimeUpgradeCrystalCost } from '../data/slimes';

export interface SlimeOwnedState {
  unlocked: boolean;
  level: number;
}

export interface DungeonProgressState {
  level: number;
  keys: number;
}

export interface BlessingRuntimeState {
  level: number;
  remainingSec: number;
}

export interface MetaSaveData {
  activeSlimeId: SlimeId;
  slimes: Record<SlimeId, SlimeOwnedState>;
  crystals: number;
  forks: number;
  dungeons: Record<DungeonId, DungeonProgressState>;
  blessings: Record<BlessingId, BlessingRuntimeState>;
}

export class MetaProgressSystem {
  public activeSlimeId: SlimeId = 'emerald';
  public slimes: Record<SlimeId, SlimeOwnedState>;
  public crystals = 10;
  public forks = 0;
  public dungeons: Record<DungeonId, DungeonProgressState>;
  public blessings: Record<BlessingId, BlessingRuntimeState>;

  constructor(saved?: MetaSaveData | null) {
    this.slimes = {
      emerald: { unlocked: true, level: 1 },
      flame: { unlocked: false, level: 1 },
      frost: { unlocked: false, level: 1 },
      thunder: { unlocked: false, level: 1 },
      shadow: { unlocked: false, level: 1 },
    };

    this.dungeons = {
      boss_rush: { level: 1, keys: 3 },
      gold_rush: { level: 1, keys: 3 },
      village_raid: { level: 1, keys: 3 },
      dwarven_king: { level: 1, keys: 3 },
    };

    this.blessings = {
      atk: { level: 1, remainingSec: 0 },
      gold: { level: 1, remainingSec: 0 },
      aspd: { level: 1, remainingSec: 0 },
    };

    if (saved) {
      if (saved.activeSlimeId && this.slimes[saved.activeSlimeId]) {
        this.activeSlimeId = saved.activeSlimeId;
      }
      if (saved.slimes) {
        for (const s of SLIME_CATALOG) {
          if (saved.slimes[s.id]) {
            this.slimes[s.id] = {
              unlocked: s.id === 'emerald' ? true : Boolean(saved.slimes[s.id].unlocked),
              level: Math.max(1, saved.slimes[s.id].level || 1),
            };
          }
        }
      }
      this.crystals = Math.max(0, Math.floor(saved.crystals ?? 60));
      this.forks = Math.max(0, Math.floor(saved.forks ?? 0));
      if (saved.dungeons) {
        for (const d of DUNGEON_CATALOG) {
          if (saved.dungeons[d.id]) {
            this.dungeons[d.id] = {
              level: Math.max(1, saved.dungeons[d.id].level || 1),
              keys: Math.max(0, saved.dungeons[d.id].keys ?? d.dailyKeys),
            };
          }
        }
      }
      if (saved.blessings) {
        for (const b of BLESSING_CATALOG) {
          if (saved.blessings[b.id]) {
            this.blessings[b.id] = {
              level: Math.max(1, saved.blessings[b.id].level || 1),
              remainingSec: Math.max(0, saved.blessings[b.id].remainingSec || 0),
            };
          }
        }
      }
    }
  }

  public exportSave(): MetaSaveData {
    return {
      activeSlimeId: this.activeSlimeId,
      slimes: JSON.parse(JSON.stringify(this.slimes)) as Record<SlimeId, SlimeOwnedState>,
      crystals: this.crystals,
      forks: this.forks,
      dungeons: JSON.parse(JSON.stringify(this.dungeons)) as Record<DungeonId, DungeonProgressState>,
      blessings: JSON.parse(JSON.stringify(this.blessings)) as Record<BlessingId, BlessingRuntimeState>,
    };
  }

  public getActiveSlimeDef(): SlimeDef {
    return SLIME_CATALOG.find((s) => s.id === this.activeSlimeId) ?? SLIME_CATALOG[0];
  }

  public equipSlime(id: SlimeId): boolean {
    if (!this.slimes[id]?.unlocked) return false;
    this.activeSlimeId = id;
    return true;
  }

  public upgradeSlime(id: SlimeId): boolean {
    const st = this.slimes[id];
    if (!st || !st.unlocked || st.level >= 200) return false;
    const cost = getSlimeUpgradeCrystalCost(st.level);
    if (this.crystals < cost) return false;
    this.crystals -= cost;
    st.level += 1;
    return true;
  }

  public getSlimeBonuses(): { atkMult: number; hpMult: number } {
    let atkBonus = 0;
    let hpBonus = 0;
    for (const def of SLIME_CATALOG) {
      const st = this.slimes[def.id];
      if (!st || !st.unlocked) continue;
      atkBonus += def.baseOwnedAtkBonus + (st.level - 1) * def.perLevelOwnedAtk;
      hpBonus += def.baseOwnedHpBonus + (st.level - 1) * (def.perLevelOwnedAtk * 0.8);
    }
    return { atkMult: 1 + atkBonus, hpMult: 1 + hpBonus };
  }

  public activateBlessing(id: BlessingId): void {
    const def = BLESSING_CATALOG.find((b) => b.id === id);
    if (!def) return;
    const st = this.blessings[id];
    if (st.remainingSec <= 0) {
      st.remainingSec = def.durationSec;
    } else {
      st.level = Math.min(20, st.level + 1);
      st.remainingSec = def.durationSec;
    }
  }

  public tickBlessings(dt: number): void {
    for (const b of BLESSING_CATALOG) {
      const st = this.blessings[b.id];
      if (st.remainingSec > 0) {
        st.remainingSec = Math.max(0, st.remainingSec - dt);
      }
    }
  }

  public getBlessingMultipliers(permanentActive = false): { atkMult: number; goldMult: number; aspdMult: number } {
    const calc = (id: BlessingId) => {
      const def = BLESSING_CATALOG.find((b) => b.id === id)!;
      const st = this.blessings[id];
      if (!permanentActive && st.remainingSec <= 0) return 1;
      return 1 + def.baseBonus + (st.level - 1) * def.perLevelBonus;
    };
    return {
      atkMult: calc('atk'),
      goldMult: calc('gold'),
      aspdMult: calc('aspd'),
    };
  }

  public refillAllDungeonKeys(extraKeys = 0): void {
    const bonus = Math.max(0, Math.floor(extraKeys));
    for (const d of DUNGEON_CATALOG) {
      this.dungeons[d.id].keys = Math.max(this.dungeons[d.id].keys, d.dailyKeys + bonus);
    }
  }
}
