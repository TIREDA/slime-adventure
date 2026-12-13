import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Coins, Download, Gem, Gift, Sparkles, Wand2 } from 'lucide-react';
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
  MAX_COMPANION_SLOTS,
  PoolType,
  RARITY_MAP,
  SKILL_CATALOG,
  WEAPON_CATALOG,
  getGachaExpRequired,
} from '../data/catalog';

import { collectionArt } from './collectionArt';
import { SummonStageOverlay } from './SummonStageOverlay';
import { generateSummonReportCard } from './SummonReportCard';
import { LoadoutBar } from './LoadoutBar';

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
      <LoadoutBar engine={engine} onMutate={onMutate} />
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
                    src={collectionArt('equip', item.id)}
                    alt={item.name}
                    className="item-art-img"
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
                    src={collectionArt('skill', skill.id)}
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
                  <img src={collectionArt('companion', comp.id)} alt="" className="item-art-img" draggable={false} />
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
                <img src={collectionArt('companion', comp.id)} alt="" className="item-art-img" draggable={false} />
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
  { pool: 'equip', title: '神兵装备池', subtitle: `武器与防具共 ${ALL_EQUIPS.length} 件`, icon: 'equip-wp_exotic', accent: '#f97316' },
  { pool: 'skill', title: '奥义技能池', subtitle: `${SKILL_CATALOG.length} 个技能，搭配元素共鸣`, icon: 'skill-arcane_bolt', accent: '#38bdf8' },
  { pool: 'companion', title: '萌宠同伴池', subtitle: `${COMPANION_CATALOG.length} 只同伴，搭配种族羁绊`, icon: 'comp-whelp_green', accent: '#22c55e' },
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
                  <img src={`/assets/icons/${card.icon}.png`} width={38} height={38} alt="" />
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
              <small>常规抽取概率</small>
              {getPoolDropTable(ratePool, engine.collection.pools[ratePool].level).map((row) => (
                <div key={row.rarity} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: row.color, fontWeight: 700 }}>{row.name}</span>
                  <span>{(row.probability * 100).toFixed(2)}%</span>
                </div>
              ))}
            </div>
            <small>100 抽保底传说，300 抽保底神话。保底按已开放的达标品质权重抽取，均未开放时直接获得保底品质。</small>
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
  engine,
  results,
  pool,
  gems,
  stageLabel,
  animationTier,
  repeatCost,
  repeat35Cost,
  fastMode,
  onPullAgain,
  onEnhancePool,
  onOpenShop,
  onMutate,
  onClose,
}: {
  engine: BattleEngine;
  results: GachaPullResult[];
  pool: PoolType;
  gems: number;
  stageLabel?: string;
  animationTier?: SummonAnimationTier;
  repeatCost: number;
  repeat35Cost?: number;
  fastMode?: boolean;
  onPullAgain: (pool: PoolType, pulls: 11 | 35) => void;
  onEnhancePool: (pool: PoolType) => void;
  onOpenShop?: () => void;
  onMutate?: (toast?: string) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState<'cinematic' | 'result'>('result');
  const [revealedCount, setRevealedCount] = useState(0);
  const [fakeoutRevealed, setFakeoutRevealed] = useState<Record<number, boolean>>({});
  const [reportUrl, setReportUrl] = useState<string | null>(null);
  const [reportBusy, setReportBusy] = useState(false);

  // 高阶置顶：永恒/神话 > 太古 > NEW > 其余品质降序
  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => {
      const scoreA = RARITY_MAP[a.rarity].order * 100 + (a.isAncient ? 50 : 0) + (a.isNew ? 10 : 0);
      const scoreB = RARITY_MAP[b.rarity].order * 100 + (b.isAncient ? 50 : 0) + (b.isNew ? 10 : 0);
      return scoreB - scoreA;
    });
  }, [results]);

  const featuredItem = sortedResults[0];
  const hasHighlight = useMemo(
    () => results.some((r) => RARITY_MAP[r.rarity].order >= 5 || r.isAncient),
    [results]
  );

  const pendingUpgrades = useMemo(() => {
    if (pool !== 'equip') return [];
    const seen = new Set<string>();
    const list: GachaPullResult[] = [];
    for (const r of sortedResults) {
      if (!r.hasPendingAffixUpgrade || seen.has(r.id)) continue;
      const st = engine.collection.getItemState(r.id);
      if (st.pendingAffixes && st.pendingAffixes.length > 0) {
        seen.add(r.id);
        list.push(r);
      }
    }
    return list;
  }, [pool, sortedResults, engine, results]);

  // 原生 <dialog> top-layer 打开管理
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  // 每次抽卡结果变化时，重置演出阶段与战报预览
  useEffect(() => {
    setReportUrl(null);
    setFakeoutRevealed({});
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && animationTier && animationTier !== 'normal' && featuredItem) {
      setStage('cinematic');
      setRevealedCount(0);
    } else {
      setStage('result');
    }
  }, [results, animationTier, featuredItem]);

  // 进入 result 阶段后触发 3D 翻牌与太古伪装反转序列
  useEffect(() => {
    if (stage !== 'result') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || (fastMode && animationTier === 'normal')) {
      const allShattered: Record<number, boolean> = {};
      sortedResults.forEach((item, i) => {
        if (item.isFakeout) allShattered[i] = true;
      });
      setFakeoutRevealed(allShattered);
      setRevealedCount(sortedResults.length);
      return;
    }

    setRevealedCount(0);
    setFakeoutRevealed({});
    let current = 0;
    let timer: number;
    const extraTimers: number[] = [];

    const reveal = () => {
      const idx = current;
      const item = sortedResults[idx];
      if (!item) return;
      const high = RARITY_MAP[item.rarity].order >= 3;
      if (item.isFakeout) {
        soundFX.playGachaFlip(false);
        const shatterTimer = window.setTimeout(() => {
          soundFX.playFakeoutShatter();
          setFakeoutRevealed((prev) => ({ ...prev, [idx]: true }));
        }, 260);
        extraTimers.push(shatterTimer);
      } else if (high || idx % 3 === 0) {
        soundFX.playGachaFlip(high);
      }
      setRevealedCount(++current);
      if (current < sortedResults.length) {
        const pause = item.isFakeout ? 560 : high ? 170 : sortedResults.length > 15 ? 36 : 70;
        timer = window.setTimeout(reveal, fastMode && !item.isFakeout ? 36 : pause);
      }
    };

    timer = window.setTimeout(reveal, 140);
    return () => {
      window.clearTimeout(timer);
      extraTimers.forEach((t) => window.clearTimeout(t));
    };
  }, [stage, sortedResults, fastMode, animationTier]);

  const revealAllNow = () => {
    const allShattered: Record<number, boolean> = {};
    sortedResults.forEach((item, i) => {
      if (item.isFakeout) allShattered[i] = true;
    });
    setFakeoutRevealed(allShattered);
    setRevealedCount(sortedResults.length);
  };

  const handleGenerateReport = async () => {
    if (reportBusy) return;
    setReportBusy(true);
    try {
      const url = await generateSummonReportCard({
        pool,
        items: results,
        stageLabel: stageLabel ?? '冒险中',
      });
      if (url) setReportUrl(url);
    } finally {
      setReportBusy(false);
    }
  };

  const cost35 = repeat35Cost ?? repeatCost * 3;
  const need11 = Math.max(0, repeatCost - gems);
  const need35 = Math.max(0, cost35 - gems);

  return (
    <dialog
      ref={dialogRef}
      className={`summon-native-dialog ${stage === 'cinematic' ? 'is-cinematic' : ''}`}
      aria-labelledby="summon-result-title"
      onCancel={(e) => {
        if (stage === 'cinematic') {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (stage === 'result' && e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      {stage === 'cinematic' && animationTier && animationTier !== 'normal' && featuredItem ? (
        <SummonStageOverlay
          tier={animationTier}
          featured={featuredItem}
          onComplete={() => setStage('result')}
        />
      ) : (
        <div className="modal-card summon-result-card">
          <div className="modal-header summon-result-head">
            <h3 id="summon-result-title">
              召唤结果 · {results.length} 件
              {animationTier && animationTier !== 'normal' && featuredItem && (
                <span className="summon-highlight">最高 {RARITY_MAP[featuredItem.rarity].name}</span>
              )}
            </h3>
            {revealedCount < sortedResults.length && (
              <button type="button" className="mini-action-btn secondary" onClick={revealAllNow}>
                全部翻开
              </button>
            )}
          </div>

          {reportUrl ? (
            <div className="summon-report-preview">
              <img src={reportUrl} alt="欧皇战报卡" className="summon-report-img" />
              <div className="summon-report-actions">
                <a href={reportUrl} download={`slime-summon-report-${Date.now()}.png`} className="modal-confirm-btn">
                  <Download size={14} />
                  保存战报 PNG
                </a>
                <button type="button" className="mini-action-btn secondary" onClick={() => setReportUrl(null)}>
                  返回结果
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="gacha-result-grid">
                {sortedResults.map((r, idx) => {
                  const rarity = RARITY_MAP[r.rarity];
                  const revealed = idx < revealedCount;
                  const isDisguised = Boolean(r.isFakeout && revealed && !fakeoutRevealed[idx]);
                  const isShattered = Boolean(r.isFakeout && revealed && fakeoutRevealed[idx]);
                  const displayRarity = isDisguised ? RARITY_MAP.rare : rarity;
                  const isHigh = !isDisguised && rarity.order >= 3;
                  const isTopGlow = !isDisguised && (rarity.order >= 5 || r.isAncient);

                  return (
                    <div
                      key={`${r.id}-${idx}`}
                      className={`gacha-cell ${revealed ? 'revealed' : 'unrevealed'} ${isHigh && revealed ? 'high-rarity' : ''} ${isDisguised ? 'fakeout-disguise' : ''} ${isShattered ? 'surprise fakeout-shatter' : ''} ${isTopGlow && revealed ? 'top-shimmer' : ''}`}
                      style={{
                        borderColor: revealed ? (r.isAncient && !isDisguised ? '#f472b6' : displayRarity.border) : '#5c402e',
                        background: revealed ? displayRarity.bg : '#2b1e17',
                        boxShadow: revealed ? `0 0 ${isHigh ? 18 : 10}px ${displayRarity.glow}` : 'none',
                      }}
                    >
                      {revealed ? (
                        isDisguised ? (
                          <>
                            <span className="new-badge" style={{ background: '#7c3aed' }}>
                              异动…
                            </span>
                            <img className="gacha-cell-art" src="/assets/icons/nav-summon.png" alt="能量异动" />
                            <div className="gacha-cell-name">神秘共鸣</div>
                            <div className="gacha-cell-rarity" style={{ color: displayRarity.color }}>
                              即将蜕变
                            </div>
                          </>
                        ) : (
                          <>
                            {(r.isNew || r.isAncient) && (
                              <span className={`new-badge ${r.isAncient ? 'ancient' : ''}`}>
                                {r.isAncient ? '✨太古' : '新'}
                              </span>
                            )}
                            <img className="gacha-cell-art" src={collectionArt(r.pool, r.id)} alt="" />
                            <div className="gacha-cell-name">{r.name}</div>
                            <div className="gacha-cell-rarity" style={{ color: rarity.color }}>
                              {rarity.name}
                              {r.isWishlistHit ? ' ★' : ''}
                            </div>
                          </>
                        )
                      ) : (
                        <img src="/assets/icons/nav-summon.png" width={32} alt="待揭晓" />
                      )}
                    </div>
                  );
                })}
              </div>

              {pendingUpgrades.length > 0 && (
                <div className="summon-affix-compare-list">
                  {pendingUpgrades.map((item) => {
                    const st = engine.collection.getItemState(item.id);
                    if (!st.pendingAffixes) return null;
                    const oldScore = scoreEquipAffixes(st.affixes, st.isAncient);
                    const newScore = scoreEquipAffixes(st.pendingAffixes, st.pendingAncient);
                    return (
                      <div key={item.id} className="summon-affix-compare-card">
                        <div className="summon-affix-compare-title">
                          <span>✨ {item.name} · 副词条对比</span>
                          <span className="summon-affix-score">
                            现 {oldScore} → 新 <b>{newScore}</b>
                          </span>
                        </div>
                        <div className="summon-affix-compare-desc">
                          {st.pendingAffixes.map((a) => a.label).join(' / ')}
                        </div>
                        <div className="summon-affix-compare-actions">
                          <button
                            type="button"
                            className="mini-action-btn primary"
                            onClick={() => {
                              engine.resolveEquipPendingAffixes(item.id, true);
                              onMutate?.(`已为 ${item.name} 替换为更优副词条`);
                            }}
                          >
                            替换为新词条
                          </button>
                          <button
                            type="button"
                            className="mini-action-btn secondary"
                            onClick={() => {
                              engine.resolveEquipPendingAffixes(item.id, false);
                              onMutate?.(`已保留 ${item.name} 原副词条`);
                            }}
                          >
                            保留旧词条
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          <div className="modal-footer summon-modal-footer">
            <button
              type="button"
              className={`mini-action-btn secondary ${!(hasHighlight && !reportUrl) ? 'full-span' : ''}`}
              onClick={() => onEnhancePool(pool)}
            >
              一键 5 合 1
            </button>
            {hasHighlight && !reportUrl && (
              <button
                type="button"
                className="mini-action-btn primary"
                disabled={reportBusy}
                onClick={handleGenerateReport}
              >
                {reportBusy ? '生成中…' : '✨ 欧皇战报'}
              </button>
            )}

            <button
              type="button"
              className={`gacha-pull-btn ${need11 > 0 ? 'need-topup' : ''}`}
              onClick={() => {
                if (need11 > 0) {
                  onClose();
                  onOpenShop?.();
                } else {
                  onPullAgain(pool, 11);
                }
              }}
            >
              <span>{need11 > 0 ? `差 ${need11} 钻 · 去补给` : '再来 11 次'}</span>
              {need11 === 0 && (
                <span className="gacha-cost">
                  <Gem size={12} /> {repeatCost}
                </span>
              )}
            </button>

            <button
              type="button"
              className={`gacha-pull-btn mega ${need35 > 0 ? 'need-topup' : ''}`}
              onClick={() => {
                if (need35 > 0) {
                  onClose();
                  onOpenShop?.();
                } else {
                  onPullAgain(pool, 35);
                }
              }}
            >
              <span>{need35 > 0 ? `差 ${need35} 钻 · 去补给` : '再来 35 次'}</span>
              {need35 === 0 && (
                <span className="gacha-cost">
                  <Gem size={12} /> {cost35}
                </span>
              )}
            </button>

            <button type="button" className="modal-confirm-btn full" onClick={onClose}>
              <Check size={15} />
              收下全部
            </button>
          </div>
        </div>
      )}
    </dialog>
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
