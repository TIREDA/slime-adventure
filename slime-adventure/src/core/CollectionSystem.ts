import {
  ALL_EQUIPS,
  ARMOR_CATALOG,
  COMPANION_CATALOG,
  CompanionId,
  EquipItemDef,
  GACHA_LEVEL_WEIGHTS,
  MAX_COMPANION_SLOTS,
  MAX_SKILL_SLOTS,
  PoolType,
  RARITY_MAP,
  RARITY_ORDER,
  RarityId,
  SKILL_CATALOG,
  SkillId,
  WEAPON_CATALOG,
  getGachaExpRequired,
} from '../data/catalog';

export interface OwnedItemState {
  level: number;
  count: number;
  unlocked: boolean;
}

export interface GachaPoolState {
  level: number;
  exp: number;
}

export type SummonAnimationTier = 'normal' | 'gold' | 'mythic' | 'exotic';

export interface DropRateEntry {
  rarity: RarityId;
  name: string;
  color: string;
  probability: number; // 0 ~ 1
}

export interface GachaPullResult {
  id: string;
  name: string;
  icon: string;
  rarity: RarityId;
  pool: PoolType;
  isNew: boolean;
  isFakeout?: boolean;
  isWishlistHit?: boolean;
}

export interface SummonRollOptions {
  wishlistItemId?: string | null;
  pityLegend?: number;
  pityMythic?: number;
  onPityUpdate?: (pityLegend: number, pityMythic: number) => void;
}

export interface SummonBatchSummary {
  pool: PoolType;
  items: GachaPullResult[];
  highestRarity: RarityId;
  animationTier: SummonAnimationTier;
  hasFakeout: boolean;
  usedTickets: number;
  spentGems: number;
  isFreePull: boolean;
}

export function getPoolCatalog(pool: PoolType) {
  return pool === 'equip' ? ALL_EQUIPS : pool === 'skill' ? SKILL_CATALOG : COMPANION_CATALOG;
}

export function getPoolWishlistCandidates(pool: PoolType) {
  return getPoolCatalog(pool).filter((item) => RARITY_MAP[item.rarity].order >= RARITY_MAP.legendary.order);
}

export function getPoolDropTable(pool: PoolType, poolLevel: number): DropRateEntry[] {
  const weights = GACHA_LEVEL_WEIGHTS[Math.max(1, Math.min(10, Math.floor(poolLevel)))];
  const availableRarities = new Set<RarityId>(getPoolCatalog(pool).map((x) => x.rarity));

  let total = 0;
  for (const r of RARITY_ORDER) {
    const w = weights[r] ?? 0;
    if (w > 0 && availableRarities.has(r)) total += w;
  }

  return RARITY_ORDER.map((r) => {
    const w = availableRarities.has(r) ? (weights[r] ?? 0) : 0;
    return {
      rarity: r,
      name: RARITY_MAP[r].name,
      color: RARITY_MAP[r].color,
      probability: total > 0 ? w / total : 0,
    };
  });
}

export function resolveAnimationTier(rarity: RarityId): SummonAnimationTier {
  const order = RARITY_MAP[rarity].order;
  if (order >= RARITY_MAP.exotic.order) return 'exotic';
  if (order >= RARITY_MAP.mythic.order) return 'mythic';
  if (order >= RARITY_MAP.legendary.order) return 'gold';
  return 'normal';
}

export interface EnhanceSummary {
  upgradedLevels: number;
  mergedCount: number;
}

export interface CollectionSaveData {
  items: Record<string, OwnedItemState>;
  equippedWeaponId: string | null;
  equippedArmorId: string | null;
  equippedSkills: SkillId[];
  equippedCompanions: CompanionId[];
  pools: Record<PoolType, GachaPoolState>;
}

export interface CombatBonuses {
  weaponEquipAtkMult: number; // 1 + x
  armorEquipHpMult: number; // 1 + x
  ownedAtkMult: number; // 1 + sum(owned)
  ownedHpMult: number; // 1 + sum(owned)
}

export function getLevelUpRequirement(level: number): number {
  return Math.min(10, Math.max(2, level + 1));
}

export function getScaledBonus(base: number, level: number): number {
  return base * (1 + (Math.max(1, level) - 1) * 0.25);
}

export class CollectionSystem {
  public items: Record<string, OwnedItemState> = {};
  public equippedWeaponId: string | null = null;
  public equippedArmorId: string | null = null;
  public equippedSkills: SkillId[] = [];
  public equippedCompanions: CompanionId[] = [];
  public pools: Record<PoolType, GachaPoolState> = {
    equip: { level: 1, exp: 0 },
    skill: { level: 1, exp: 0 },
    companion: { level: 1, exp: 0 },
  };

  constructor(saved?: CollectionSaveData | null) {
    if (saved && saved.items) {
      this.items = {};
      for (const [id, st] of Object.entries(saved.items)) {
        this.items[id] = { level: Math.max(1, st.level || 1), count: Math.max(0, st.count || 0), unlocked: Boolean(st.unlocked) };
      }
      this.equippedWeaponId = saved.equippedWeaponId ?? null;
      this.equippedArmorId = saved.equippedArmorId ?? null;
      this.equippedSkills = Array.isArray(saved.equippedSkills) ? saved.equippedSkills.slice(0, MAX_SKILL_SLOTS) : [];
      this.equippedCompanions = Array.isArray(saved.equippedCompanions)
        ? saved.equippedCompanions.slice(0, MAX_COMPANION_SLOTS)
        : [];
      if (saved.pools) {
        this.pools = {
          equip: saved.pools.equip ?? { level: 1, exp: 0 },
          skill: saved.pools.skill ?? { level: 1, exp: 0 },
          companion: saved.pools.companion ?? { level: 1, exp: 0 },
        };
      }
    } else {
      // 严格起步：仅解锁 1 个普通技能与 1 只普通同伴，其余全靠推关攒钻召唤解锁
      this.grantItem('barrage', 1);
      this.grantItem('chicken', 1);
      this.equippedSkills = ['barrage'];
      this.equippedCompanions = ['chicken'];
    }
  }

  public exportSave(): CollectionSaveData {
    return {
      items: JSON.parse(JSON.stringify(this.items)) as Record<string, OwnedItemState>,
      equippedWeaponId: this.equippedWeaponId,
      equippedArmorId: this.equippedArmorId,
      equippedSkills: [...this.equippedSkills],
      equippedCompanions: [...this.equippedCompanions],
      pools: {
        equip: { ...this.pools.equip },
        skill: { ...this.pools.skill },
        companion: { ...this.pools.companion },
      },
    };
  }

  public getItemState(id: string): OwnedItemState {
    return this.items[id] ?? { level: 1, count: 0, unlocked: false };
  }

  public grantItem(id: string, amount = 1): boolean {
    const existing = this.items[id];
    if (!existing || !existing.unlocked) {
      this.items[id] = { level: 1, count: Math.max(0, amount - 1), unlocked: true };
      return true; // isNew
    }
    existing.count += amount;
    return false;
  }

  public rollGacha(pool: PoolType, pulls: number, options?: SummonRollOptions): GachaPullResult[] {
    const poolState = this.pools[pool];
    const results: GachaPullResult[] = [];
    let pityLegend = Math.max(0, options?.pityLegend ?? 0);
    let pityMythic = Math.max(0, options?.pityMythic ?? 0);
    const wishlistId = options?.wishlistItemId ?? null;

    for (let i = 0; i < pulls; i++) {
      pityLegend += 1;
      pityMythic += 1;

      let minOrder = 0;
      if (pityMythic >= 300) {
        minOrder = RARITY_MAP.mythic.order;
      } else if (pityLegend >= 100) {
        minOrder = RARITY_MAP.legendary.order;
      }

      const rarity = this.pickRarity(poolState.level, pool, minOrder);
      const picked = this.pickItemByPoolAndRarity(pool, rarity, wishlistId);
      const isNew = this.grantItem(picked.id, 1);

      const pickedOrder = RARITY_MAP[picked.rarity].order;
      if (pickedOrder >= RARITY_MAP.legendary.order) pityLegend = 0;
      if (pickedOrder >= RARITY_MAP.mythic.order) pityMythic = 0;

      const isFakeout = pickedOrder >= RARITY_MAP.mythic.order && Math.random() < 0.35;
      const isWishlistHit = Boolean(wishlistId && picked.id === wishlistId);

      results.push({
        id: picked.id,
        name: picked.name,
        icon: picked.icon,
        rarity: picked.rarity,
        pool,
        isNew,
        isFakeout,
        isWishlistHit,
      });

      // 自动为新获得的空槽位装备
      if (isNew) {
        if (pool === 'equip') {
          const eq = ALL_EQUIPS.find((e) => e.id === picked.id);
          if (eq?.category === 'weapon' && !this.equippedWeaponId) this.equippedWeaponId = eq.id;
          if (eq?.category === 'armor' && !this.equippedArmorId) this.equippedArmorId = eq.id;
        } else if (pool === 'skill') {
          if (this.equippedSkills.length < MAX_SKILL_SLOTS && !this.equippedSkills.includes(picked.id as SkillId)) {
            this.equippedSkills.push(picked.id as SkillId);
          }
        } else if (pool === 'companion') {
          if (
            this.equippedCompanions.length < MAX_COMPANION_SLOTS &&
            !this.equippedCompanions.includes(picked.id as CompanionId)
          ) {
            this.equippedCompanions.push(picked.id as CompanionId);
          }
        }
      }

      // 推进卡池等级经验
      if (poolState.level < 10) {
        poolState.exp += 1;
        const req = getGachaExpRequired(poolState.level);
        if (poolState.exp >= req) {
          poolState.exp -= req;
          poolState.level += 1;
        }
      }
    }

    options?.onPityUpdate?.(pityLegend, pityMythic);

    // 结果按品质从高到低排序，高阶金红卡一眼最显眼
    results.sort((a, b) => RARITY_MAP[b.rarity].order - RARITY_MAP[a.rarity].order);
    return results;
  }

  public enhanceAll(pool: PoolType): EnhanceSummary {
    let upgradedLevels = 0;
    let mergedCount = 0;

    const orderedLists: Array<Array<{ id: string; nextTierId?: string }>> =
      pool === 'equip'
        ? [WEAPON_CATALOG, ARMOR_CATALOG]
        : pool === 'skill'
          ? [SKILL_CATALOG]
          : [COMPANION_CATALOG];

    for (const list of orderedLists) {
      for (const item of list) {
        const st = this.items[item.id];
        if (!st || !st.unlocked) continue;

        // 1. 先尽量升级自身等级
        while (st.level < 100) {
          const req = getLevelUpRequirement(st.level);
          if (st.count >= req) {
            st.count -= req;
            st.level += 1;
            upgradedLevels += 1;
          } else {
            break;
          }
        }

        // 2. 若已达 5 合 1 条件（例如多余 >= 5 碎片且有更高阶），执行自动合成
        if (item.nextTierId && st.count >= 5) {
          const merges = Math.floor(st.count / 5);
          st.count -= merges * 5;
          this.grantItem(item.nextTierId, merges);
          mergedCount += merges;
        }
      }
    }

    return { upgradedLevels, mergedCount };
  }

  public hasAnyEnhanceable(pool: PoolType): boolean {
    const list = pool === 'equip' ? ALL_EQUIPS : pool === 'skill' ? SKILL_CATALOG : COMPANION_CATALOG;
    for (const item of list) {
      const st = this.items[item.id];
      if (!st || !st.unlocked) continue;
      if (st.level < 100 && st.count >= getLevelUpRequirement(st.level)) return true;
      if (item.nextTierId && st.count >= 5) return true;
    }
    return false;
  }

  public equipItem(id: string): boolean {
    const st = this.items[id];
    if (!st || !st.unlocked) return false;
    const eq = ALL_EQUIPS.find((e) => e.id === id);
    if (!eq) return false;
    if (eq.category === 'weapon') this.equippedWeaponId = eq.id;
    else this.equippedArmorId = eq.id;
    return true;
  }

  public autoEquipBest(): boolean {
    let changed = false;
    const bestWeapon = this.findBestEquip(WEAPON_CATALOG);
    if (bestWeapon && bestWeapon.id !== this.equippedWeaponId) {
      this.equippedWeaponId = bestWeapon.id;
      changed = true;
    }
    const bestArmor = this.findBestEquip(ARMOR_CATALOG);
    if (bestArmor && bestArmor.id !== this.equippedArmorId) {
      this.equippedArmorId = bestArmor.id;
      changed = true;
    }
    return changed;
  }

  public toggleEquipSkill(id: SkillId): boolean {
    const st = this.items[id];
    if (!st || !st.unlocked) return false;
    const idx = this.equippedSkills.indexOf(id);
    if (idx >= 0) {
      if (this.equippedSkills.length <= 1) return false; // 至少保留 1 个技能
      this.equippedSkills.splice(idx, 1);
      return true;
    }
    if (this.equippedSkills.length >= MAX_SKILL_SLOTS) return false;
    this.equippedSkills.push(id);
    return true;
  }

  public toggleEquipCompanion(id: CompanionId): boolean {
    const st = this.items[id];
    if (!st || !st.unlocked) return false;
    const idx = this.equippedCompanions.indexOf(id);
    if (idx >= 0) {
      this.equippedCompanions.splice(idx, 1);
      return true;
    }
    if (this.equippedCompanions.length >= MAX_COMPANION_SLOTS) return false;
    this.equippedCompanions.push(id);
    return true;
  }

  public getCombatBonuses(): CombatBonuses {
    let weaponEquipAtk = 0;
    let armorEquipHp = 0;
    let ownedAtk = 0;
    let ownedHp = 0;

    for (const w of WEAPON_CATALOG) {
      const st = this.items[w.id];
      if (!st || !st.unlocked) continue;
      ownedAtk += getScaledBonus(w.baseOwnedBonus, st.level);
      if (this.equippedWeaponId === w.id) {
        weaponEquipAtk = getScaledBonus(w.baseEquipBonus, st.level);
      }
    }

    for (const a of ARMOR_CATALOG) {
      const st = this.items[a.id];
      if (!st || !st.unlocked) continue;
      ownedHp += getScaledBonus(a.baseOwnedBonus, st.level);
      if (this.equippedArmorId === a.id) {
        armorEquipHp = getScaledBonus(a.baseEquipBonus, st.level);
      }
    }

    for (const s of SKILL_CATALOG) {
      const st = this.items[s.id];
      if (!st || !st.unlocked) continue;
      ownedAtk += getScaledBonus(s.baseOwnedAtkBonus, st.level);
    }

    for (const c of COMPANION_CATALOG) {
      const st = this.items[c.id];
      if (!st || !st.unlocked) continue;
      ownedAtk += getScaledBonus(c.baseOwnedAtkBonus, st.level);
    }

    return {
      weaponEquipAtkMult: 1 + weaponEquipAtk,
      armorEquipHpMult: 1 + armorEquipHp,
      ownedAtkMult: 1 + ownedAtk,
      ownedHpMult: 1 + ownedHp,
    };
  }

  private findBestEquip(list: EquipItemDef[]): EquipItemDef | null {
    let best: EquipItemDef | null = null;
    let bestVal = -1;
    for (const item of list) {
      const st = this.items[item.id];
      if (!st || !st.unlocked) continue;
      const val = getScaledBonus(item.baseEquipBonus, st.level);
      if (val > bestVal) {
        bestVal = val;
        best = item;
      }
    }
    return best;
  }

  private pickRarity(poolLevel: number, pool: PoolType, minOrder = 0): RarityId {
    const weights = GACHA_LEVEL_WEIGHTS[Math.max(1, Math.min(10, poolLevel))];
    const availableRarities = new Set<RarityId>(getPoolCatalog(pool).map((x) => x.rarity));

    // 保底触发：在可用稀有度中寻找 >= minOrder 的最高/合法池
    if (minOrder > 0) {
      const qualified = RARITY_ORDER.filter((r) => availableRarities.has(r) && RARITY_MAP[r].order >= minOrder);
      if (qualified.length > 0) {
        let qTotal = 0;
        const qEntries: Array<[RarityId, number]> = [];
        for (const r of qualified) {
          const w = Math.max(0.01, weights[r] ?? 0.01);
          qEntries.push([r, w]);
          qTotal += w;
        }
        let roll = Math.random() * qTotal;
        for (const [r, w] of qEntries) {
          roll -= w;
          if (roll <= 0) return r;
        }
        return qEntries[0][0];
      }
      // 若当前池尚无 >= minOrder 的稀有度，则保底给该池最高稀有度
      const sortedAvail = Array.from(availableRarities).sort(
        (a, b) => RARITY_MAP[b].order - RARITY_MAP[a].order
      );
      if (sortedAvail.length > 0) return sortedAvail[0];
    }

    let total = 0;
    const entries: Array<[RarityId, number]> = [];
    for (const [r, w] of Object.entries(weights) as Array<[RarityId, number]>) {
      if (w > 0 && availableRarities.has(r)) {
        entries.push([r, w]);
        total += w;
      }
    }

    let roll = Math.random() * total;
    for (const [r, w] of entries) {
      roll -= w;
      if (roll <= 0) return r;
    }
    return entries[0][0];
  }

  private pickItemByPoolAndRarity(pool: PoolType, rarity: RarityId, wishlistItemId?: string | null) {
    const source = getPoolCatalog(pool);
    const candidates = source.filter((item) => item.rarity === rarity);
    if (candidates.length === 0) return source[0];

    // 心愿单权重 ×2
    if (wishlistItemId && candidates.some((c) => c.id === wishlistItemId)) {
      let totalWeight = 0;
      const weighted = candidates.map((c) => {
        const w = c.id === wishlistItemId ? 2 : 1;
        totalWeight += w;
        return { item: c, w };
      });
      let roll = Math.random() * totalWeight;
      for (const entry of weighted) {
        roll -= entry.w;
        if (roll <= 0) return entry.item;
      }
    }

    return candidates[Math.floor(Math.random() * candidates.length)];
  }
}
