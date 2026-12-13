import { useEffect, useState } from 'react';
import { Check, Coins, Gem, Gift, Sparkles, Wand2 } from 'lucide-react';
import { soundFX } from '../audio/SoundFX';
import { BattleEngine, OfflineRewardInfo } from '../core/BattleEngine';
import {
  GachaPullResult,
  SummonAnimationTier,
  getLevelUpRequirement,
  getPoolDropTable,
  getPoolWishlistCandidates,
  getScaledBonus,
} from '../core/CollectionSystem';
import { getAffixSlotCount, scoreEquipAffixes } from '../core/AffixSystem';
import { SUMMON_PITY_LEGEND, SUMMON_PITY_MYTHIC, SUMMON_WISHLIST_UNLOCK_LEVEL } from '../core/SummonSystem';
import {
  ALL_EQUIPS,
  ARMOR_CATALOG,
  COMPANION_CATALOG,
  GACHA_COST_11,
  MAX_COMPANION_SLOTS,
  PoolType,
  RARITY_MAP,
  SKILL_CATALOG,
  WEAPON_CATALOG,
  getGachaExpRequired,
} from '../data/catalog';

function getEquipArtProps(id: string): { src: string; filter?: string } {
  const armorFiles = new Set(['ar_leaf', 'ar_leather', 'ar_steel', 'ar_rune', 'ar_gold', 'ar_phoenix']);
  if (armorFiles.has(id)) return { src: `/assets/icons/${id}.png` };
  if (id === 'ar_exotic') return { src: '/assets/icons/ar_phoenix.png', filter: 'hue-rotate(175deg) brightness(1.15)' };

  // 武器复用已生成的高精厚涂大剑与战斧，按阶梯精准多材质调色
  const weaponStyle: Record<string, { src: string; filter?: string }> = {
    wp_wood: { src: '/assets/icons/stat-atk.png', filter: 'sepia(0.85) saturate(0.75) brightness(0.88)' },
    wp_copper: { src: '/assets/icons/stat-atk.png', filter: 'sepia(0.55) hue-rotate(-15deg) saturate(1.3)' },
    wp_iron: { src: '/assets/icons/stat-critDmg.png', filter: 'hue-rotate(185deg) saturate(0.85) brightness(1.05)' },
    wp_crystal: { src: '/assets/icons/stat-atk.png', filter: 'hue-rotate(250deg) saturate(1.5)' },
    wp_flame: { src: '/assets/icons/stat-critDmg.png', filter: 'hue-rotate(12deg) saturate(1.45) brightness(1.05)' },
    wp_dragon: { src: '/assets/icons/stat-critDmg.png', filter: 'saturate(1.7) contrast(1.1)' },
    wp_exotic: { src: '/assets/icons/stat-atk.png', filter: 'hue-rotate(42deg) saturate(1.8) brightness(1.18)' },
  };
  return weaponStyle[id] ?? { src: '/assets/icons/stat-atk.png' };
}

function formatPercent(val: number): string {
  const pct = val * 100;
  if (pct >= 1000) return `${Math.round(pct).toLocaleString()}%`;
  if (pct >= 100) return `${Math.round(pct)}%`;
  return `${pct.toFixed(0)}%`;
}

interface PanelProps {
  engine: BattleEngine;
  onMutate: (toast?: string) => void;
}

interface AffixDetailProps {
  engine: BattleEngine;
  category: 'weapon' | 'armor';
  selectedId: string | null;
  onMutate: (toast?: string) => void;
}

/** 极简验证壳：副词条展示 / 待定词条择优 / 重铸 / 同部位无损萃取 */
function AffixDetail({ engine, category, selectedId, onMutate }: AffixDetailProps) {
  const col = engine.collection;
  const [locked, setLocked] = useState<number[]>([]);
  const equippedId = category === 'weapon' ? col.equippedWeaponId : col.equippedArmorId;
  const id = selectedId && ALL_EQUIPS.find((e) => e.id === selectedId)?.category === category ? selectedId : equippedId;
  const def = id ? ALL_EQUIPS.find((e) => e.id === id) : null;
  if (!def || !id) return null;
  const st = col.getItemState(id);
  const slots = getAffixSlotCount(def.rarity);

  const toggleLock = (i: number) =>
    setLocked((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <div className="affix-detail" style={{ gridColumn: '1 / -1', padding: 8, border: '1px dashed #a8956f', borderRadius: 8 }}>
      <div className="item-name">
        {def.name} · 副词条 {st.isAncient ? '✨太古' : ''}
        <span style={{ float: 'right' }}>重铸石 💎{col.reforgeStones}</span>
      </div>
      {slots === 0 ? (
        <div className="item-meta">蓝阶及以上才有副词条槽位</div>
      ) : (
        <>
          {(st.affixes ?? []).map((a, i) => (
            <div key={i} className="item-stat-line" style={{ opacity: locked.includes(i) ? 0.7 : 1 }}>
              <label>
                <input type="checkbox" checked={locked.includes(i)} onChange={() => toggleLock(i)} /> 锁定
              </label>{' '}
              {a.label}
            </div>
          ))}
          {st.pendingAffixes && (
            <div className="item-stat-line" style={{ color: '#b45309' }}>
              新词条（评分 {scoreEquipAffixes(st.pendingAffixes, st.pendingAncient)} vs 现 {scoreEquipAffixes(st.affixes, st.isAncient)}）：
              {st.pendingAffixes.map((a) => a.label).join(' / ')}
              <div>
                <button type="button" className="mini-action-btn primary" onClick={() => { engine.resolveEquipPendingAffixes(id, true); onMutate('已替换为新词条'); }}>
                  替换
                </button>
                <button type="button" className="mini-action-btn secondary" onClick={() => { engine.resolveEquipPendingAffixes(id, false); onMutate('已保留旧词条'); }}>
                  保留
                </button>
              </div>
            </div>
          )}
          <button
            type="button"
            className="mini-action-btn primary"
            onClick={() => {
              const res = engine.reforgeEquipAffixes(id, locked);
              onMutate(res.msg);
            }}
          >
            重铸（💎{col.getReforgeCost(locked.length)}）
          </button>
          {equippedId && equippedId !== id && (
            <button
              type="button"
              className="mini-action-btn secondary"
              onClick={() => {
                const res = engine.extractEquipAffixes(id, equippedId);
                onMutate(res.msg);
              }}
            >
              萃取至已装备（💎3）
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function EquipAndSkillPanel({ engine, onMutate }: PanelProps) {
  const [subTab, setSubTab] = useState<'weapon' | 'armor' | 'skill' | 'companion'>('weapon');
  const col = engine.collection;
  const [selectedEquipId, setSelectedEquipId] = useState<string | null>(null);

  const handleEnhance = () => {
    const pool: PoolType = subTab === 'skill' ? 'skill' : subTab === 'companion' ? 'companion' : 'equip';
    const res = engine.enhancePool(pool);
    if (res.upgradedLevels === 0 && res.mergedCount === 0) {
      onMutate('暂无可升级或可 5 合 1 的物品');
    } else {
      onMutate(`强化成功：升 ${res.upgradedLevels} 级，5合1合成 ${res.mergedCount} 件高阶！`);
    }
  };

  const handleAutoEquip = () => {
    if (engine.autoEquipBestGear()) {
      onMutate('已自动装备最强武器与防具！');
    } else {
      onMutate('当前已是最佳装备');
    }
  };

  const equipList = subTab === 'weapon' ? WEAPON_CATALOG : ARMOR_CATALOG;
  const canEnhance = col.hasAnyEnhanceable(
    subTab === 'skill' ? 'skill' : subTab === 'companion' ? 'companion' : 'equip'
  );

  return (
    <div className="subpanel-wrap">
      <div className="panel-toolbar">
        <div className="subtab-pills">
          <button
            type="button"
            className={`subtab-pill ${subTab === 'weapon' ? 'active' : ''}`}
            onClick={() => setSubTab('weapon')}
          >
            武器
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'armor' ? 'active' : ''}`}
            onClick={() => setSubTab('armor')}
          >
            防具
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'skill' ? 'active' : ''}`}
            onClick={() => setSubTab('skill')}
          >
            技能({col.equippedSkills.length})
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'companion' ? 'active' : ''}`}
            onClick={() => setSubTab('companion')}
          >
            同伴({col.equippedCompanions.length})
          </button>
        </div>

        <div className="toolbar-btns">
          {(subTab === 'weapon' || subTab === 'armor') && (
            <button type="button" className="mini-action-btn secondary" onClick={handleAutoEquip}>
              最强
            </button>
          )}
          <button
            type="button"
            className={`mini-action-btn primary ${canEnhance ? 'glow' : ''}`}
            onClick={handleEnhance}
          >
            <Wand2 size={12} />
            强化
          </button>
        </div>
      </div>

      <div className="bonus-summary-bar">
        <span>持有总攻击 +{formatPercent(engine.bonuses.ownedAtkMult - 1)}</span>
        <span>持有总血量 +{formatPercent(engine.bonuses.ownedHpMult - 1)}</span>
      </div>

      <div className="panel-scroll">
        {subTab === 'weapon' || subTab === 'armor' ? (
          <div className="item-grid">
            {equipList.map((item) => {
              const st = col.getItemState(item.id);
              const rarity = RARITY_MAP[item.rarity];
              const isEquipped =
                item.category === 'weapon'
                  ? col.equippedWeaponId === item.id
                  : col.equippedArmorId === item.id;
              const req = getLevelUpRequirement(st.level);
              const equipBonus = getScaledBonus(item.baseEquipBonus, st.level);
              const ownedBonus = getScaledBonus(item.baseOwnedBonus, st.level);

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`item-card ${st.unlocked ? '' : 'locked'} ${isEquipped ? 'equipped' : ''}`}
                  style={{
                    borderColor: st.unlocked ? rarity.border : '#c4b59d',
                    background: st.unlocked ? rarity.bg : '#e8decb',
                  }}
                  onClick={() => {
                    if (!st.unlocked) return;
                    setSelectedEquipId(item.id);
                    if (engine.equipGear(item.id)) {
                      onMutate(`已装备【${item.name}】`);
                    }
                  }}
                >
                  {isEquipped && <span className="equip-tag">已装备</span>}
                  <div className="item-rarity-dot" style={{ background: rarity.color }}>
                    {rarity.name}
                  </div>
                  <img
                    src={getEquipArtProps(item.id).src}
                    alt={item.name}
                    className="item-art-img"
                    style={{ filter: getEquipArtProps(item.id).filter }}
                    draggable={false}
                  />
                  <div className="item-name">{item.name}</div>
                  <div className="item-meta">
                    {st.unlocked ? `Lv.${st.level}` : '未解锁'}
                  </div>
                  <div className="item-stat-line">
                    装 +{formatPercent(equipBonus)} / 持 +{formatPercent(ownedBonus)}
                  </div>
                  <div className="item-count-bar">
                    <div
                      className="item-count-fill"
                      style={{ width: `${Math.min(100, (st.count / req) * 100)}%` }}
                    />
                    <span>
                      {st.count}/{req}
                    </span>
                  </div>
                </button>
              );
            })}
            <AffixDetail
              engine={engine}
              category={subTab === 'weapon' ? 'weapon' : 'armor'}
              selectedId={selectedEquipId}
              onMutate={onMutate}
            />
          </div>
        ) : subTab === 'skill' ? (
          <div className="item-grid">
            {SKILL_CATALOG.map((skill) => {
              const st = col.getItemState(skill.id);
              const rarity = RARITY_MAP[skill.rarity];
              const isEquipped = col.equippedSkills.includes(skill.id);
              const req = getLevelUpRequirement(st.level);
              const mult = getScaledBonus(skill.baseMultiplier, st.level);

              return (
                <button
                  key={skill.id}
                  type="button"
                  className={`item-card ${st.unlocked ? '' : 'locked'} ${isEquipped ? 'equipped' : ''}`}
                  style={{
                    borderColor: st.unlocked ? rarity.border : '#c4b59d',
                    background: st.unlocked ? rarity.bg : '#e8decb',
                  }}
                  onClick={() => {
                    if (!st.unlocked) return;
                    if (engine.toggleSkillEquip(skill.id)) {
                      onMutate(isEquipped ? `已卸下技能【${skill.name}】` : `已装配技能【${skill.name}】`);
                    }
                  }}
                >
                  {isEquipped && <span className="equip-tag">出战中</span>}
                  <div className="item-rarity-dot" style={{ background: rarity.color }}>
                    {rarity.name}
                  </div>
                  <img
                    src={`/assets/icons/skill-${skill.id}.png`}
                    alt={skill.name}
                    className="item-art-img"
                    draggable={false}
                  />
                  <div className="item-name">{skill.name}</div>
                  <div className="item-meta">
                    {st.unlocked ? `Lv.${st.level} · CD ${skill.cooldown}s` : '抽卡解锁'}
                  </div>
                  <div className="item-stat-line">威力 {Math.round(mult * 100)}%</div>
                  <div className="item-count-bar">
                    <div
                      className="item-count-fill"
                      style={{ width: `${Math.min(100, (st.count / req) * 100)}%` }}
                    />
                    <span>
                      {st.count}/{req}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="item-grid">
            {COMPANION_CATALOG.map((comp) => {
              const st = col.getItemState(comp.id);
              const rarity = RARITY_MAP[comp.rarity];
              const isEquipped = col.equippedCompanions.includes(comp.id);
              const req = getLevelUpRequirement(st.level);
              const dmgPct = Math.round(getScaledBonus(comp.baseDamageMult, st.level) * 100);
              const ownedPct = formatPercent(getScaledBonus(comp.baseOwnedAtkBonus, st.level));

              return (
                <button
                  key={comp.id}
                  type="button"
                  className={`item-card ${st.unlocked ? '' : 'locked'} ${isEquipped ? 'equipped' : ''}`}
                  style={{
                    borderColor: st.unlocked ? rarity.border : '#c4b59d',
                    background: st.unlocked ? rarity.bg : '#e8decb',
                  }}
                  onClick={() => {
                    if (!st.unlocked) return;
                    if (engine.toggleCompanionEquip(comp.id)) {
                      onMutate(isEquipped ? `已召回【${comp.name}】` : `【${comp.name}】已出战！`);
                    }
                  }}
                >
                  {isEquipped && <span className="equip-tag">出战中</span>}
                  <div className="item-rarity-dot" style={{ background: rarity.color }}>
                    {rarity.name}
                  </div>
                  {comp.spriteAsset ? (
                    <img src={comp.spriteAsset} alt={comp.name} className="item-art-img" draggable={false} />
                  ) : (
                    <div className="item-emoji">{comp.icon}</div>
                  )}
                  <div className="item-name">{comp.name}</div>
                  <div className="item-meta">
                    {st.unlocked ? `Lv.${st.level}` : '抽卡解锁'}
                  </div>
                  <div className="item-stat-line">
                    伤 {dmgPct}% / 持 +{ownedPct}
                  </div>
                  <div className="item-count-bar">
                    <div
                      className="item-count-fill"
                      style={{ width: `${Math.min(100, (st.count / req) * 100)}%` }}
                    />
                    <span>
                      {st.count}/{req}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function CompanionPanel({ engine, onMutate }: PanelProps) {
  const col = engine.collection;
  const canEnhance = col.hasAnyEnhanceable('companion');

  const handleEnhance = () => {
    const res = engine.enhancePool('companion');
    if (res.upgradedLevels === 0 && res.mergedCount === 0) {
      onMutate('暂无可升级或可 5 合 1 的同伴');
    } else {
      onMutate(`同伴强化：升 ${res.upgradedLevels} 级，5合1合成 ${res.mergedCount} 只高阶！`);
    }
  };

  return (
    <div className="subpanel-wrap">
      <div className="panel-toolbar">
        <div className="panel-title">
          萌宠同伴 ({col.equippedCompanions.length}/{MAX_COMPANION_SLOTS} 出战)
        </div>
        <button
          type="button"
          className={`mini-action-btn primary ${canEnhance ? 'glow' : ''}`}
          onClick={handleEnhance}
        >
          <Wand2 size={12} />
          一键强化
        </button>
      </div>

      <div className="bonus-summary-bar">
        <span>点击已解锁同伴即可随时上下阵并肩作战</span>
      </div>

      <div className="panel-scroll">
        <div className="item-grid">
          {COMPANION_CATALOG.map((comp) => {
            const st = col.getItemState(comp.id);
            const rarity = RARITY_MAP[comp.rarity];
            const isEquipped = col.equippedCompanions.includes(comp.id);
            const req = getLevelUpRequirement(st.level);
            const dmgPct = Math.round(getScaledBonus(comp.baseDamageMult, st.level) * 100);
            const ownedPct = formatPercent(getScaledBonus(comp.baseOwnedAtkBonus, st.level));

            return (
              <button
                key={comp.id}
                type="button"
                className={`item-card ${st.unlocked ? '' : 'locked'} ${isEquipped ? 'equipped' : ''}`}
                style={{
                  borderColor: st.unlocked ? rarity.border : '#c4b59d',
                  background: st.unlocked ? rarity.bg : '#e8decb',
                }}
                onClick={() => {
                  if (!st.unlocked) return;
                  if (engine.toggleCompanionEquip(comp.id)) {
                    onMutate(isEquipped ? `已召回【${comp.name}】` : `【${comp.name}】已出战！`);
                  }
                }}
              >
                {isEquipped && <span className="equip-tag">出战中</span>}
                <div className="item-rarity-dot" style={{ background: rarity.color }}>
                  {rarity.name}
                </div>
                <div className="item-emoji">{comp.icon}</div>
                <div className="item-name">{comp.name}</div>
                <div className="item-meta">
                  {st.unlocked ? `Lv.${st.level} · 攻速 ${(1 / comp.attackInterval).toFixed(1)}/s` : '抽卡解锁'}
                </div>
                <div className="item-stat-line">
                  伤害 {dmgPct}% / 持 +{ownedPct}
                </div>
                <div className="item-count-bar">
                  <div
                    className="item-count-fill"
                    style={{ width: `${Math.min(100, (st.count / req) * 100)}%` }}
                  />
                  <span>
                    {st.count}/{req}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface GachaShopProps {
  engine: BattleEngine;
  gems: number;
  onPull: (pool: PoolType, pulls: 1 | 11 | 35) => void;
  onDailyFreePull: (pool: PoolType) => void;
  onMutate: (msg?: string) => void;
}

const POOL_CARDS: Array<{ pool: PoolType; title: string; subtitle: string; icon: string; accent: string }> = [
  { pool: 'equip', title: '神兵装备池', subtitle: '武器 & 防具，双加成战力暴涨', icon: '⚔️', accent: '#f97316' },
  { pool: 'skill', title: '奥义技能池', subtitle: '陨石 / 闪电 / 冰霜 / 狂暴 / 剧毒', icon: '🔥', accent: '#38bdf8' },
  { pool: 'companion', title: '萌宠同伴池', subtitle: '赤焰小龙、雪鸮等 5 只萌宠助战', icon: '🐉', accent: '#22c55e' },
];

export function GachaShopPanel({ engine, gems, onPull, onDailyFreePull, onMutate }: GachaShopProps) {
  const [ratePool, setRatePool] = useState<PoolType | null>(null);
  const dayKey = engine.shop.getCurrentDayKey();

  return (
    <div className="subpanel-wrap">
      <div className="panel-toolbar">
        <div className="panel-title">
          <Sparkles size={16} color="#eab308" />
          奇幻召唤商店
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className={`mini-action-btn ${engine.summon.fastMode ? 'primary' : 'secondary'}`}
            onClick={() => {
              const on = engine.toggleSummonFastMode();
              onMutate(on ? '已开启极速翻牌（保留金/红/彩高光）' : '已关闭极速翻牌');
            }}
          >
            极速:{engine.summon.fastMode ? '开' : '关'}
          </button>
          <div className="shop-gem-pill">
            <Gem size={13} />
            {gems}
          </div>
        </div>
      </div>

      <div className="panel-scroll">
        {POOL_CARDS.map((card) => {
          const st = engine.collection.pools[card.pool];
          const meta = engine.summon.getPoolMeta(card.pool);
          const tickets = engine.summon.tickets[card.pool];
          const cost11 = engine.summon.calculatePullCost(card.pool, 11);
          const cost35 = engine.summon.calculatePullCost(card.pool, 35);
          const canFree = engine.summon.canClaimDailyFreePull(card.pool, dayKey);
          const wishlistCandidates = getPoolWishlistCandidates(card.pool);
          const wishlistUnlocked = st.level >= SUMMON_WISHLIST_UNLOCK_LEVEL;
          const expReq = getGachaExpRequired(st.level);
          const pct = st.level >= 10 ? 100 : Math.min(100, (st.exp / expReq) * 100);

          return (
            <div key={card.pool} className="gacha-pool-card">
              <div className="gacha-pool-head">
                <div className="gacha-pool-icon" style={{ background: card.accent }}>
                  {card.icon}
                </div>
                <div className="gacha-pool-info">
                  <div className="gacha-pool-title-row">
                    <span className="gacha-pool-title">{card.title}</span>
                    <span className="gacha-lv-badge">召唤 Lv.{st.level}</span>
                    <button
                      type="button"
                      className="mini-action-btn secondary"
                      style={{ marginLeft: 'auto', padding: '2px 6px', fontSize: 11 }}
                      onClick={() => setRatePool(card.pool)}
                    >
                      概率
                    </button>
                  </div>
                  <div className="gacha-pool-sub">
                    券 {tickets} · 金保底 {meta.pityLegend}/{SUMMON_PITY_LEGEND} · 红保底 {meta.pityMythic}/
                    {SUMMON_PITY_MYTHIC}
                  </div>
                  <div className="gacha-exp-bar">
                    <div className="gacha-exp-fill" style={{ width: `${pct}%` }} />
                    <span>{st.level >= 10 ? 'MAX 最高概率' : `升级经验 ${st.exp}/${expReq}`}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 6 }}>
                <label style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                  心愿单:
                  <select
                    disabled={!wishlistUnlocked}
                    value={meta.wishlistItemId ?? ''}
                    style={{ fontSize: 11, padding: '2px 4px', borderRadius: 6 }}
                    onChange={(e) => {
                      const val = e.target.value || null;
                      const res = engine.setSummonWishlist(card.pool, val);
                      onMutate(res.msg);
                    }}
                  >
                    <option value="">
                      {wishlistUnlocked ? '未指定（可选 ×2 权重）' : `Lv.${SUMMON_WISHLIST_UNLOCK_LEVEL} 解锁`}
                    </option>
                    {wishlistCandidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        [{RARITY_MAP[c.rarity].name}] {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="mini-action-btn secondary"
                  disabled={!canFree}
                  onClick={() => onDailyFreePull(card.pool)}
                >
                  {canFree ? '每日免费 1 抽' : '今日已免抽'}
                </button>
              </div>

              <div className="gacha-btn-row">
                <button
                  type="button"
                  className="gacha-pull-btn"
                  disabled={gems < cost11.gemCost}
                  onClick={() => onPull(card.pool, 11)}
                >
                  <span>召唤 11 次</span>
                  <span className="gacha-cost">
                    {cost11.usedTickets > 0 ? `券${cost11.usedTickets}+` : ''}
                    <Gem size={12} /> {cost11.gemCost}
                  </span>
                </button>
                <button
                  type="button"
                  className="gacha-pull-btn mega"
                  disabled={gems < cost35.gemCost}
                  onClick={() => onPull(card.pool, 35)}
                >
                  <span>召唤 35 次</span>
                  <span className="gacha-cost">
                    {cost35.usedTickets > 0 ? `券${cost35.usedTickets}+` : ''}
                    <Gem size={12} /> {cost35.gemCost}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 极简概率公示弹窗 */}
      {ratePool && (
        <div className="modal-backdrop" onClick={() => setRatePool(null)}>
          <div className="modal-card compact" onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 8px' }}>
              概率公示 · Lv.{engine.collection.pools[ratePool].level}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, marginBottom: 10 }}>
              {getPoolDropTable(ratePool, engine.collection.pools[ratePool].level).map((row) => (
                <div key={row.rarity} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: row.color, fontWeight: 700 }}>{row.name}</span>
                  <span>{(row.probability * 100).toFixed(2)}%</span>
                </div>
              ))}
            </div>
            <button type="button" className="modal-confirm-btn full" onClick={() => setRatePool(null)}>
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function GachaResultModal({
  results,
  pool,
  gems,
  animationTier,
  hasFakeout,
  fastMode,
  onPullAgain,
  onEnhancePool,
  onClose,
}: {
  results: GachaPullResult[];
  pool: PoolType;
  gems: number;
  animationTier?: SummonAnimationTier;
  hasFakeout?: boolean;
  fastMode?: boolean;
  onPullAgain: (pool: PoolType, pulls: 11 | 35) => void;
  onEnhancePool: (pool: PoolType) => void;
  onClose: () => void;
}) {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    // 极速模式下常规出货直接一步展示，保留金/红/彩高光节奏
    if (fastMode && (!animationTier || animationTier === 'normal')) {
      setRevealedCount(results.length);
      return;
    }
    setRevealedCount(0);
    let current = 0;
    const stepMs = results.length > 15 ? 36 : 72;
    const startTimer = window.setTimeout(() => {
      const iv = window.setInterval(() => {
        current += 1;
        setRevealedCount(current);
        const item = results[current - 1];
        if (item) {
          const isHigh = RARITY_MAP[item.rarity].order >= 3;
          if (isHigh || current % 3 === 1) {
            soundFX.playGachaFlip(isHigh);
          }
        }
        if (current >= results.length) {
          window.clearInterval(iv);
        }
      }, stepMs);
      return () => window.clearInterval(iv);
    }, 240);

    return () => window.clearTimeout(startTimer);
  }, [results, fastMode, animationTier]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            ✨ 召唤结果（共 {results.length} 件）
            {animationTier && animationTier !== 'normal' ? ` [${animationTier.toUpperCase()}]` : ''}
            {hasFakeout ? ' [FAKE-OUT]' : ''}
          </h3>
        </div>
        <div className="gacha-result-grid">
          {results.map((r, idx) => {
            const rarity = RARITY_MAP[r.rarity];
            const revealed = idx < revealedCount;
            const isHigh = rarity.order >= 3;
            return (
              <div
                key={`${r.id}-${idx}`}
                className={`gacha-cell ${revealed ? 'revealed' : 'unrevealed'} ${isHigh && revealed ? 'high-rarity' : ''}`}
                style={{
                  borderColor: revealed ? rarity.border : '#5c402e',
                  background: revealed ? rarity.bg : '#2b1e17',
                  boxShadow: revealed ? `0 0 ${isHigh ? 18 : 10}px ${rarity.glow}` : 'none',
                }}
              >
                {revealed ? (
                  <>
                    {r.isNew && <span className="new-badge">NEW</span>}
                    <div className="gacha-cell-emoji">{r.icon}</div>
                    <div className="gacha-cell-name">{r.name}</div>
                    <div className="gacha-cell-rarity" style={{ color: rarity.color }}>
                      {rarity.name}
                      {r.isWishlistHit ? ' ★' : ''}
                    </div>
                  </>
                ) : (
                  <div className="gacha-card-back">?</div>
                )}
              </div>
            );
          })}
        </div>
        <div className="modal-footer">
          <button type="button" className="mini-action-btn secondary" onClick={() => onEnhancePool(pool)}>
            一键 5 合 1
          </button>
          <button
            type="button"
            className="gacha-pull-btn"
            disabled={gems < GACHA_COST_11}
            onClick={() => onPullAgain(pool, 11)}
          >
            <span>再来 11 连</span>
            <span className="gacha-cost">
              <Gem size={12} /> {GACHA_COST_11}
            </span>
          </button>
          <button type="button" className="modal-confirm-btn" onClick={onClose}>
            <Check size={15} />
            收下全部
          </button>
        </div>
      </div>
    </div>
  );
}

export function OfflineRewardModal({
  info,
  onClaim,
}: {
  info: OfflineRewardInfo;
  onClaim: () => void;
}) {
  const hours = Math.floor(info.minutes / 60);
  const mins = info.minutes % 60;
  const durationLabel = hours > 0 ? `${hours} 小时 ${mins} 分钟` : `${mins} 分钟`;

  return (
    <div className="modal-backdrop">
      <div className="modal-card compact">
        <div className="offline-icon-wrap">
          <Gift size={36} color="#fef08a" />
        </div>
        <h3 className="offline-title">离线挂机宝箱</h3>
        <p className="offline-desc">你离开了 {durationLabel}，史莱姆一直在努力打怪攒钱！</p>
        <div className="offline-gold-box">
          <Coins size={22} color="#f59e0b" />
          <span>+{info.gold.format()} 金币</span>
        </div>
        <button type="button" className="modal-confirm-btn full" onClick={onClaim}>
          开心收下
        </button>
      </div>
    </div>
  );
}
