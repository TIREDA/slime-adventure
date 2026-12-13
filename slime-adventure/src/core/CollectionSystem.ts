import {
  ALL_EQUIPS,
  ARMOR_CATALOG,
  COMPANION_CATALOG,
  CompanionId,
  CompanionRace,
  EQUIP_SET_BONUSES,
  EquipItemDef,
  EquipSetTheme,
  GACHA_LEVEL_WEIGHTS,
  MAX_COMPANION_SLOTS,
  MAX_SKILL_SLOTS,
  PoolType,
  RARITY_MAP,
  RARITY_ORDER,
  RarityId,
  SKILL_CATALOG,
  SkillElement,
  SkillId,
  WEAPON_CATALOG,
  getGachaExpRequired,
} from '../data/catalog';
import {
  AFFIX_EXTRACT_COST,
  AFFIX_REFORGE_BASE_COST,
  AffixSummary,
  ItemAffix,
  getAffixSlotCount,
  rollEquipAffixes,
  scoreEquipAffixes,
  summarizeEquipAffixes,
} from './AffixSystem';

export interface OwnedItemState {
  level: number;
  count: number;
  unlocked: boolean;
  affixes?: ItemAffix[];
  isAncient?: boolean;
  pendingAffixes?: ItemAffix[];
  pendingAncient?: boolean;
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
  isAncient?: boolean;
  hasPendingAffixUpgrade?: boolean;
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
  reforgeStones?: number;
}

export interface CombatBonuses {
  // 展示用分项（兼容旧 UI）
  weaponEquipAtkMult: number; // 1 + weaponEquipAtk
  armorEquipHpMult: number; // 1 + armorEquipHp
  ownedAtkMult: number; // 1 + sum(ownedAtk)
  ownedHpMult: number; // 1 + sum(ownedHp)

  // 严格遵循铁律 2：乘区 2（装备与图鉴）单一加法收束括号
  equipAndCatalogAtkMult: number; // 1 + weaponEquip + ownedAtk + affixAtk + setAtk + synergyAtk
  equipAndCatalogHpMult: number; // max(0.5, 1 + armorEquip + ownedHp + affixHp + synergyHp)

  // 汇入其他乘区加法池的附加项
  activeSetTheme: EquipSetTheme | null;
  affixSummary: AffixSummary;
  critRateAdd: number;
  critDmgAdd: number;
  bossDmgAdd: number;
  aspdAdd: number;
  doubleShotAdd: number;
  skillDmgAdd: number;
  skillCdrAdd: number;
  compDmgAdd: number;
  goldAdd: number;
  dmgReduceAdd: number;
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
  public reforgeStones = 10;

  constructor(saved?: CollectionSaveData | null) {
    if (saved && saved.items) {
      this.items = {};
      for (const [id, st] of Object.entries(saved.items)) {
        this.items[id] = {
          level: Math.max(1, st.level || 1),
          count: Math.max(0, st.count || 0),
          unlocked: Boolean(st.unlocked),
          affixes: Array.isArray(st.affixes) ? st.affixes.map((a) => ({ ...a })) : undefined,
          isAncient: Boolean(st.isAncient),
          pendingAffixes: Array.isArray(st.pendingAffixes)
            ? st.pendingAffixes.map((a) => ({ ...a }))
            : undefined,
          pendingAncient: st.pendingAncient !== undefined ? Boolean(st.pendingAncient) : undefined,
        };
      }
      this.equippedWeaponId = saved.equippedWeaponId ?? null;
      this.equippedArmorId = saved.equippedArmorId ?? null;
      this.equippedSkills = Array.isArray(saved.equippedSkills)
        ? saved.equippedSkills.slice(0, MAX_SKILL_SLOTS)
        : [];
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
      this.reforgeStones = Math.max(0, Math.floor(saved.reforgeStones ?? 10));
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
      reforgeStones: this.reforgeStones,
    };
  }

  public getItemState(id: string): OwnedItemState {
    return this.items[id] ?? { level: 1, count: 0, unlocked: false };
  }

  public grantItem(id: string, amount = 1): boolean {
    const existing = this.items[id];
    const equipDef = ALL_EQUIPS.find((e) => e.id === id);

    if (!existing || !existing.unlocked) {
      const nextState: OwnedItemState = {
        level: 1,
        count: Math.max(0, amount - 1),
        unlocked: true,
      };
      if (equipDef && getAffixSlotCount(equipDef.rarity) > 0) {
        const rolled = rollEquipAffixes(equipDef.category, equipDef.rarity);
        nextState.affixes = rolled.affixes;
        nextState.isAncient = rolled.isAncient;
      }
      this.items[id] = nextState;
      return true; // isNew
    }
    existing.count += amount;
    // 兼容旧存档中尚未生成副词条的蓝及以上装备
    if (equipDef && getAffixSlotCount(equipDef.rarity) > 0 && (!existing.affixes || existing.affixes.length === 0)) {
      const rolled = rollEquipAffixes(equipDef.category, equipDef.rarity);
      existing.affixes = rolled.affixes;
      existing.isAncient = rolled.isAncient;
    }
    return false;
  }

  /**
   * 抽到蓝及以上重复装备时自动 Roll 新词条，若更优或触发太古则暂存至 pendingAffixes 待玩家择优替换
   */
  private rollDuplicateEquipAffix(def: EquipItemDef): { isAncient: boolean; hasPendingUpgrade: boolean } {
    if (getAffixSlotCount(def.rarity) <= 0) return { isAncient: false, hasPendingUpgrade: false };
    const st = this.items[def.id];
    if (!st) return { isAncient: false, hasPendingUpgrade: false };

    // 紫及以上重复装备额外产出 1 颗重铸石
    if (RARITY_MAP[def.rarity].order >= RARITY_MAP.epic.order) {
      this.reforgeStones += 1;
    }

    const rolled = rollEquipAffixes(def.category, def.rarity);
    const oldScore = scoreEquipAffixes(st.affixes, st.isAncient);
    const newScore = scoreEquipAffixes(rolled.affixes, rolled.isAncient);
    const pendingScore = scoreEquipAffixes(st.pendingAffixes, st.pendingAncient);

    const isBetterThanCurrent =
      newScore > oldScore || (rolled.isAncient && !st.isAncient);
    const isBetterThanPending = newScore >= pendingScore;

    if (isBetterThanCurrent && isBetterThanPending) {
      st.pendingAffixes = rolled.affixes;
      st.pendingAncient = rolled.isAncient;
      return { isAncient: rolled.isAncient, hasPendingUpgrade: true };
    }
    return { isAncient: rolled.isAncient, hasPendingUpgrade: false };
  }

  public resolvePendingAffixes(itemId: string, accept: boolean): boolean {
    const st = this.items[itemId];
    if (!st || !st.pendingAffixes || st.pendingAffixes.length === 0) return false;
    if (accept) {
      st.affixes = st.pendingAffixes.map((a) => ({ ...a }));
      st.isAncient = Boolean(st.pendingAncient);
    }
    delete st.pendingAffixes;
    delete st.pendingAncient;
    return true;
  }

  public getReforgeCost(lockedCount: number): number {
    return AFFIX_REFORGE_BASE_COST + Math.max(0, lockedCount) * 2;
  }

  public reforgeEquipAffixes(
    itemId: string,
    lockedIndices: number[] = []
  ): { ok: boolean; msg: string; cost: number } {
    const def = ALL_EQUIPS.find((e) => e.id === itemId);
    const st = this.items[itemId];
    if (!def || !st || !st.unlocked) {
      return { ok: false, msg: '装备未解锁', cost: 0 };
    }
    const slotCount = getAffixSlotCount(def.rarity);
    if (slotCount <= 0) {
      return { ok: false, msg: '蓝阶及以上装备才可重铸副词条', cost: 0 };
    }

    const validLocked = Array.from(new Set(lockedIndices)).filter((i) => i >= 0 && i < slotCount);
    if (validLocked.length >= slotCount) {
      return { ok: false, msg: '至少保留 1 条未锁定词条', cost: 0 };
    }

    const cost = this.getReforgeCost(validLocked.length);
    if (this.reforgeStones < cost) {
      return { ok: false, msg: `重铸石不足（需要 ${cost} 颗）`, cost };
    }

    this.reforgeStones -= cost;
    const rolled = rollEquipAffixes(def.category, def.rarity, {
      existing: st.affixes,
      lockedIndices: validLocked,
      preserveAncient: Boolean(st.isAncient),
    });
    st.affixes = rolled.affixes;
    st.isAncient = rolled.isAncient;
    return {
      ok: true,
      msg: rolled.isAncient ? `重铸完成（太古词条生效）！` : '副词条重铸完成！',
      cost,
    };
  }

  public extractEquipAffixes(
    fromId: string,
    toId: string
  ): { ok: boolean; msg: string; cost: number } {
    if (fromId === toId) return { ok: false, msg: '不能萃取到同一件装备', cost: 0 };
    const fromDef = ALL_EQUIPS.find((e) => e.id === fromId);
    const toDef = ALL_EQUIPS.find((e) => e.id === toId);
    const fromSt = this.items[fromId];
    const toSt = this.items[toId];

    if (!fromDef || !toDef || !fromSt?.unlocked || !toSt?.unlocked) {
      return { ok: false, msg: '源装备或目标装备未解锁', cost: 0 };
    }
    if (fromDef.category !== toDef.category) {
      return { ok: false, msg: '仅支持同部位无损萃取（武器→武器 / 防具→防具）', cost: 0 };
    }
    if (!fromSt.affixes || fromSt.affixes.length === 0) {
      return { ok: false, msg: '源装备没有可萃取的副词条', cost: 0 };
    }
    const targetSlots = getAffixSlotCount(toDef.rarity);
    if (targetSlots <= 0) {
      return { ok: false, msg: '目标装备无副词条槽位', cost: 0 };
    }
    if (this.reforgeStones < AFFIX_EXTRACT_COST) {
      return { ok: false, msg: `重铸石不足（萃取需要 ${AFFIX_EXTRACT_COST} 颗）`, cost: AFFIX_EXTRACT_COST };
    }

    this.reforgeStones -= AFFIX_EXTRACT_COST;
    const transferred = fromSt.affixes.slice(0, targetSlots).map((a) => ({ ...a }));
    // 若目标装备槽位更多，保留目标多余槽位或自动补齐
    if (transferred.length < targetSlots) {
      const existingTarget = toSt.affixes ?? [];
      for (let i = transferred.length; i < targetSlots; i++) {
        if (existingTarget[i]) {
          transferred.push({ ...existingTarget[i] });
        } else {
          const extra = rollEquipAffixes(toDef.category, toDef.rarity).affixes[0];
          if (extra) transferred.push(extra);
        }
      }
    }

    toSt.affixes = transferred;
    toSt.isAncient = Boolean(fromSt.isAncient || toSt.isAncient);

    // 源装备清空旧词条并重新生成常规基础词条（保留装备本身等级与持有加成）
    const resetRoll = rollEquipAffixes(fromDef.category, fromDef.rarity);
    fromSt.affixes = resetRoll.affixes;
    fromSt.isAncient = false;
    delete fromSt.pendingAffixes;
    delete fromSt.pendingAncient;

    return {
      ok: true,
      msg: `已将【${fromDef.name}】词条无损萃取至【${toDef.name}】！`,
      cost: AFFIX_EXTRACT_COST,
    };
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

      let isAncient = false;
      let hasPendingAffixUpgrade = false;
      if (pool === 'equip') {
        const eqDef = ALL_EQUIPS.find((e) => e.id === picked.id);
        if (eqDef) {
          if (isNew) {
            isAncient = Boolean(this.items[picked.id]?.isAncient);
          } else {
            const dup = this.rollDuplicateEquipAffix(eqDef);
            isAncient = dup.isAncient;
            hasPendingAffixUpgrade = dup.hasPendingUpgrade;
          }
        }
      }

      const pickedOrder = RARITY_MAP[picked.rarity].order;
      if (pickedOrder >= RARITY_MAP.legendary.order) pityLegend = 0;
      if (pickedOrder >= RARITY_MAP.mythic.order) pityMythic = 0;

      const isFakeout =
        (pickedOrder >= RARITY_MAP.mythic.order && Math.random() < 0.35) || isAncient;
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
        isAncient,
        hasPendingAffixUpgrade,
      });

      // 自动为新获得的空槽位装备
      if (isNew) {
        if (pool === 'equip') {
          const eq = ALL_EQUIPS.find((e) => e.id === picked.id);
          if (eq?.category === 'weapon' && !this.equippedWeaponId) this.equippedWeaponId = eq.id;
          if (eq?.category === 'armor' && !this.equippedArmorId) this.equippedArmorId = eq.id;
        } else if (pool === 'skill') {
          if (this.equippedSkills.length < MAX_SKILL_SLOTS && !this.equippedSkills.includes(picked.id)) {
            this.equippedSkills.push(picked.id);
          }
        } else if (pool === 'companion') {
          if (
            this.equippedCompanions.length < MAX_COMPANION_SLOTS &&
            !this.equippedCompanions.includes(picked.id)
          ) {
            this.equippedCompanions.push(picked.id);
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

  public getActiveEquipSetTheme(): EquipSetTheme | null {
    if (!this.equippedWeaponId || !this.equippedArmorId) return null;
    const wp = WEAPON_CATALOG.find((w) => w.id === this.equippedWeaponId);
    const ar = ARMOR_CATALOG.find((a) => a.id === this.equippedArmorId);
    if (!wp || !ar) return null;
    return wp.setTheme === ar.setTheme ? wp.setTheme : null;
  }

  public getActiveSkillElementCounts(): Record<SkillElement, number> {
    const counts: Record<SkillElement, number> = {
      fire: 0,
      ice: 0,
      thunder: 0,
      poison: 0,
      arcane: 0,
      physical: 0,
    };
    for (const id of this.equippedSkills) {
      const def = SKILL_CATALOG.find((s) => s.id === id);
      if (def) counts[def.element] += 1;
    }
    return counts;
  }

  public getActiveCompanionRaceCounts(): Record<CompanionRace, number> {
    const counts: Record<CompanionRace, number> = {
      bird: 0,
      amphibian: 0,
      reptile: 0,
      beast: 0,
      dragon: 0,
      spirit: 0,
    };
    for (const id of this.equippedCompanions) {
      const def = COMPANION_CATALOG.find((c) => c.id === id);
      if (def) counts[def.race] += 1;
    }
    return counts;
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

    // 装备副词条汇总
    const weaponAffixes = this.equippedWeaponId ? this.items[this.equippedWeaponId]?.affixes : undefined;
    const armorAffixes = this.equippedArmorId ? this.items[this.equippedArmorId]?.affixes : undefined;
    const affixSummary = summarizeEquipAffixes([weaponAffixes, armorAffixes]);

    let extraAtkAdd = affixSummary.atkAdd;
    let extraHpAdd = affixSummary.hpAdd;
    let critRateAdd = affixSummary.critRateAdd;
    let critDmgAdd = affixSummary.critDmgAdd;
    let bossDmgAdd = affixSummary.bossDmgAdd;
    let aspdAdd = affixSummary.aspdAdd;
    let doubleShotAdd = affixSummary.doubleShotAdd;
    let skillDmgAdd = affixSummary.skillDmgAdd;
    let skillCdrAdd = 0;
    let compDmgAdd = 0;
    let goldAdd = affixSummary.goldAdd;
    let dmgReduceAdd = affixSummary.dmgReduceAdd;

    // 2 件套共鸣
    const activeSetTheme = this.getActiveEquipSetTheme();
    if (activeSetTheme) {
      const setDef = EQUIP_SET_BONUSES[activeSetTheme];
      extraAtkAdd += setDef.atkAdd ?? 0;
      bossDmgAdd += setDef.bossDmgAdd ?? 0;
      critRateAdd += setDef.critRateAdd ?? 0;
      critDmgAdd += setDef.critDmgAdd ?? 0;
      aspdAdd += setDef.aspdAdd ?? 0;
      doubleShotAdd += setDef.doubleShotAdd ?? 0;
      skillDmgAdd += setDef.skillDmgAdd ?? 0;
      skillCdrAdd += setDef.skillCdrAdd ?? 0;
    }

    // 技能元素共鸣（2/4 同系）
    const elemCounts = this.getActiveSkillElementCounts();
    if (elemCounts.fire >= 4) {
      extraAtkAdd += 0.28;
      skillDmgAdd += 0.2;
    } else if (elemCounts.fire >= 2) {
      extraAtkAdd += 0.12;
    }
    if (elemCounts.ice >= 4) {
      dmgReduceAdd += 0.14;
      critDmgAdd += 0.3;
    } else if (elemCounts.ice >= 2) {
      dmgReduceAdd += 0.06;
    }
    if (elemCounts.thunder >= 4) {
      critRateAdd += 0.12;
      critDmgAdd += 0.35;
    } else if (elemCounts.thunder >= 2) {
      critRateAdd += 0.05;
    }
    if (elemCounts.poison >= 4) {
      bossDmgAdd += 0.35;
      skillDmgAdd += 0.15;
    } else if (elemCounts.poison >= 2) {
      bossDmgAdd += 0.15;
    }
    if (elemCounts.arcane >= 4) {
      skillCdrAdd += 0.12;
      skillDmgAdd += 0.25;
    } else if (elemCounts.arcane >= 2) {
      skillCdrAdd += 0.06;
    }
    if (elemCounts.physical >= 4) {
      aspdAdd += 0.18;
      extraAtkAdd += 0.15;
    } else if (elemCounts.physical >= 2) {
      aspdAdd += 0.08;
    }

    // 同伴种族羁绊（2/3 同族）+ 固定天生趣味性格全局效果
    const raceCounts = this.getActiveCompanionRaceCounts();
    if (raceCounts.bird >= 3) {
      compDmgAdd += 0.45;
      aspdAdd += 0.08;
    } else if (raceCounts.bird >= 2) {
      compDmgAdd += 0.2;
    }
    if (raceCounts.amphibian >= 3) {
      extraHpAdd += 0.45;
      goldAdd += 0.15;
    } else if (raceCounts.amphibian >= 2) {
      extraHpAdd += 0.2;
    }
    if (raceCounts.reptile >= 3) {
      bossDmgAdd += 0.35;
      compDmgAdd += 0.2;
    } else if (raceCounts.reptile >= 2) {
      bossDmgAdd += 0.15;
    }
    if (raceCounts.beast >= 3) {
      critDmgAdd += 0.55;
      critRateAdd += 0.06;
    } else if (raceCounts.beast >= 2) {
      critDmgAdd += 0.25;
    }
    if (raceCounts.dragon >= 3) {
      extraAtkAdd += 0.4;
      skillDmgAdd += 0.2;
    } else if (raceCounts.dragon >= 2) {
      extraAtkAdd += 0.18;
    }
    if (raceCounts.spirit >= 3) {
      skillDmgAdd += 0.45;
      skillCdrAdd += 0.06;
    } else if (raceCounts.spirit >= 2) {
      skillDmgAdd += 0.2;
    }

    for (const compId of this.equippedCompanions) {
      const def = COMPANION_CATALOG.find((c) => c.id === compId);
      if (!def) continue;
      if (def.personality === 'miser') goldAdd += 0.15;
      else if (def.personality === 'guardian') dmgReduceAdd += 0.04;
      else if (def.personality === 'hunter') bossDmgAdd += 0.12;
    }

    return {
      weaponEquipAtkMult: 1 + weaponEquipAtk,
      armorEquipHpMult: 1 + armorEquipHp,
      ownedAtkMult: 1 + ownedAtk,
      ownedHpMult: 1 + ownedHp,
      equipAndCatalogAtkMult: Math.max(0.5, 1 + weaponEquipAtk + ownedAtk + extraAtkAdd),
      equipAndCatalogHpMult: Math.max(0.5, 1 + armorEquipHp + ownedHp + extraHpAdd),
      activeSetTheme,
      affixSummary,
      critRateAdd,
      critDmgAdd,
      bossDmgAdd,
      aspdAdd,
      doubleShotAdd,
      skillDmgAdd,
      skillCdrAdd,
      compDmgAdd,
      goldAdd,
      dmgReduceAdd,
    };
  }

  private findBestEquip(list: EquipItemDef[]): EquipItemDef | null {
    let best: EquipItemDef | null = null;
    let bestVal = -1;
    for (const item of list) {
      const st = this.items[item.id];
      if (!st || !st.unlocked) continue;
      const val =
        getScaledBonus(item.baseEquipBonus, st.level) + scoreEquipAffixes(st.affixes, st.isAncient) * 0.002;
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

    if (minOrder > 0) {
      const qualified = RARITY_ORDER.filter((r) => availableRarities.has(r) && RARITY_MAP[r].order >= minOrder);
      if (qualified.length > 0) {
        let qTotal = 0;
        const qEntries: Array<[RarityId, number]> = [];
        for (const r of qualified) {
          // 保底只在已开放的品质中按比例抽取，未开放的更高品质保持零概率。
          const w = weights[r] ?? 0;
          if (w <= 0) continue;
          qEntries.push([r, w]);
          qTotal += w;
        }
        if (qTotal === 0) return qualified[0];
        let roll = Math.random() * qTotal;
        for (const [r, w] of qEntries) {
          roll -= w;
          if (roll <= 0) return r;
        }
        return qEntries[0][0];
      }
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
