import { useState } from 'react';
import { Check, Coins, Gem, KeyRound, Lock, Play, RefreshCw, Zap } from 'lucide-react';
import { BattleEngine, DungeonResultModalInfo } from '../core/BattleEngine';
import { getFeatureRule, isFeatureUnlocked } from '../core/UnlockSystem';
import { RARITY_MAP } from '../data/catalog';
import { BLESSING_CATALOG, DUNGEON_CATALOG } from '../data/dungeons';
import { SLIME_CATALOG, SlimeId, getSlimeUpgradeCrystalCost } from '../data/slimes';
import { MiningAndResearchPanel, RelicPanel, TraitsPanel, VillagePanel } from './EndgamePanels';
import { DungeonCrestIcon } from './GameIcons';

const SLIME_HUE_FILTERS: Record<SlimeId, string> = {
  emerald: 'none',
  flame: 'hue-rotate(-115deg) saturate(1.45) brightness(1.05)',
  frost: 'hue-rotate(85deg) saturate(1.2) brightness(1.1)',
  thunder: 'hue-rotate(-55deg) saturate(1.35) brightness(1.12)',
  shadow: 'hue-rotate(155deg) saturate(1.25) brightness(0.95)',
};

interface MetaPanelProps {
  engine: BattleEngine;
  onMutate: (toast?: string) => void;
}

export function BlessingStrip({ engine, onMutate }: MetaPanelProps) {
  return (
    <div className="blessing-strip">
      {BLESSING_CATALOG.map((b) => {
        const st = engine.meta.blessings[b.id];
        const active = st.remainingSec > 0;
        const mins = Math.ceil(st.remainingSec / 60);
        const pct = Math.round((b.baseBonus + (st.level - 1) * b.perLevelBonus) * 100);
        return (
          <button
            key={b.id}
            type="button"
            className={`blessing-pill ${active ? 'active' : ''}`}
            style={{ borderColor: active ? b.accentColor : '#6e472d' }}
            onClick={() => {
              engine.activateBlessing(b.id);
              onMutate(`${b.name} Lv.${engine.meta.blessings[b.id].level} 已激活（+${pct}%）！`);
            }}
          >
            <span>{b.icon}</span>
            <span className="blessing-text">
              {active ? `${b.name} +${pct}% (${mins}m)` : `${b.name} 激活`}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SlimeRosterPanel({ engine, onMutate }: MetaPanelProps) {
  const [subTab, setSubTab] = useState<'roster' | 'relics' | 'traits'>('roster');
  const bonuses = engine.meta.getSlimeBonuses();

  return (
    <div className="subpanel-wrap">
      <div className="panel-toolbar">
        <div className="subtab-pills">
          <button
            type="button"
            className={`subtab-pill ${subTab === 'roster' ? 'active' : ''}`}
            onClick={() => setSubTab('roster')}
          >
            军团
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'relics' ? 'active' : ''}`}
            onClick={() => {
              if (!isFeatureUnlocked('relics', engine.maxStageReached)) {
                onMutate(getFeatureRule('relics').hint);
                return;
              }
              setSubTab('relics');
            }}
          >
            {!isFeatureUnlocked('relics', engine.maxStageReached) && <Lock size={11} style={{ marginRight: 3 }} />}
            遗物(7槽)
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'traits' ? 'active' : ''}`}
            onClick={() => {
              if (!isFeatureUnlocked('advancedGrowth', engine.maxStageReached)) {
                onMutate(getFeatureRule('advancedGrowth').hint);
                return;
              }
              setSubTab('traits');
            }}
          >
            {!isFeatureUnlocked('advancedGrowth', engine.maxStageReached) && (
              <Lock size={11} style={{ marginRight: 3 }} />
            )}
            特性洗练
          </button>
        </div>

        <div className="crystal-pill">
          {subTab === 'roster'
            ? `💎 水晶 ${engine.meta.crystals}`
            : subTab === 'relics'
              ? `🍴 叉子 ${engine.meta.forks}`
              : `🎲 特性点 ${engine.endgame.traitPoints}`}
        </div>
      </div>

      {subTab === 'roster' && (
        <>
          <div className="bonus-summary-bar">
            <span>全员持有攻击 +{Math.round((bonuses.atkMult - 1) * 100)}%</span>
            <span>全员持有血量 +{Math.round((bonuses.hpMult - 1) * 100)}%</span>
          </div>

          <div className="panel-scroll">
            {SLIME_CATALOG.map((def) => {
              const st = engine.meta.slimes[def.id];
              const isActive = engine.meta.activeSlimeId === def.id;
              const upgCost = getSlimeUpgradeCrystalCost(st.level);
              const ownedAtkPct = Math.round((def.baseOwnedAtkBonus + (st.level - 1) * def.perLevelOwnedAtk) * 100);

              return (
                <div key={def.id} className={`slime-card ${isActive ? 'active' : ''} ${st.unlocked ? '' : 'locked'}`}>
                  <div className="slime-avatar" style={{ borderColor: def.rarityColor }}>
                    <img
                      src="/assets/hero-slime.png"
                      alt={def.name}
                      className="slime-avatar-img"
                      style={{ filter: SLIME_HUE_FILTERS[def.id] }}
                      draggable={false}
                    />
                    <em style={{ background: def.rarityColor }}>{def.rarityName}</em>
                  </div>

                  <div className="slime-info">
                    <div className="slime-title-row">
                      <span className="slime-name">{def.name}</span>
                      {st.unlocked && <span className="stat-lv">Lv.{st.level}</span>}
                      {isActive && <span className="slime-active-tag">出战中</span>}
                    </div>
                    <div className="slime-skill-line">
                      专属技【{def.skillName}】：{def.skillDesc}
                    </div>
                    <div className="slime-bonus-line">永久持有：攻击 +{ownedAtkPct}%</div>
                  </div>

                  <div className="slime-actions">
                    {!st.unlocked ? (
                      <button
                        type="button"
                        className="mini-action-btn secondary"
                        onClick={() => {
                          const res = engine.unlockOrEquipSlime(def.id);
                          onMutate(res.message);
                        }}
                      >
                        <Gem size={11} />
                        {def.unlockGems} 解锁
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="mini-action-btn primary"
                          disabled={engine.meta.crystals < upgCost}
                          onClick={() => {
                            if (engine.upgradeSlime(def.id)) {
                              onMutate(`【${def.name}】升至 Lv.${engine.meta.slimes[def.id].level}！`);
                            }
                          }}
                        >
                          升级 💎{upgCost}
                        </button>
                        {!isActive && (
                          <button
                            type="button"
                            className="mini-action-btn secondary"
                            onClick={() => {
                              const res = engine.unlockOrEquipSlime(def.id);
                              onMutate(res.message);
                            }}
                          >
                            出战
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {subTab === 'relics' && <RelicPanel engine={engine} onMutate={onMutate} />}
      {subTab === 'traits' && <TraitsPanel engine={engine} onMutate={onMutate} />}
    </div>
  );
}

export function DungeonPanel({ engine, onMutate }: MetaPanelProps) {
  const [subTab, setSubTab] = useState<'dungeons' | 'mine' | 'village'>('dungeons');

  return (
    <div className="subpanel-wrap">
      <div className="panel-toolbar">
        <div className="subtab-pills">
          <button
            type="button"
            className={`subtab-pill ${subTab === 'dungeons' ? 'active' : ''}`}
            onClick={() => setSubTab('dungeons')}
          >
            四大副本
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'mine' ? 'active' : ''}`}
            onClick={() => {
              if (!isFeatureUnlocked('relics', engine.maxStageReached)) {
                onMutate(getFeatureRule('relics').hint);
                return;
              }
              setSubTab('mine');
            }}
          >
            {!isFeatureUnlocked('relics', engine.maxStageReached) && <Lock size={11} style={{ marginRight: 3 }} />}
            挖矿科研
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'village' ? 'active' : ''}`}
            onClick={() => {
              if (!isFeatureUnlocked('relics', engine.maxStageReached)) {
                onMutate(getFeatureRule('relics').hint);
                return;
              }
              setSubTab('village');
            }}
          >
            {!isFeatureUnlocked('relics', engine.maxStageReached) && <Lock size={11} style={{ marginRight: 3 }} />}
            战利品村落
          </button>
        </div>

        {subTab === 'dungeons' && (
          <button
            type="button"
            className="mini-action-btn secondary"
            onClick={() => {
              engine.meta.refillAllDungeonKeys();
              onMutate('已免费补满全部副本每日钥匙！');
            }}
          >
            <RefreshCw size={11} />
            补钥匙
          </button>
        )}
      </div>

      {subTab === 'dungeons' && (
        <>
          <div className="bonus-summary-bar">
            <span>💎 水晶 {engine.meta.crystals}</span>
            <span>🍴 叉子 {engine.meta.forks}</span>
            <span>🪨 矿石 {engine.endgame.ore}</span>
          </div>

          <div className="panel-scroll">
            {DUNGEON_CATALOG.map((d) => {
              const prog = engine.meta.dungeons[d.id];
              const canSweep = prog.level > 1 && prog.keys > 0 && !engine.activeDungeon;

              return (
                <div key={d.id} className="dungeon-card">
                  <div className="dungeon-icon" style={{ background: d.accentColor }}>
                    <DungeonCrestIcon id={d.id} size={26} />
                  </div>

                  <div className="dungeon-info">
                    <div className="dungeon-head">
                      <span className="dungeon-name">{d.name}</span>
                      <span className="gacha-lv-badge">Lv.{prog.level}</span>
                    </div>
                    <div className="dungeon-sub">{d.subtitle}</div>
                    <div className="dungeon-meta">
                      <span>产出：{d.rewardLabel}</span>
                      <span className="key-badge">
                        <KeyRound size={11} /> {prog.keys}/{d.dailyKeys}
                      </span>
                    </div>
                  </div>

                  <div className="dungeon-btns">
                    <button
                      type="button"
                      className="mini-action-btn primary"
                      disabled={prog.keys <= 0 || Boolean(engine.activeDungeon)}
                      onClick={() => {
                        const res = engine.enterDungeon(d.id);
                        onMutate(res.ok ? `进入【${d.name} Lv.${prog.level}】！` : res.message);
                      }}
                    >
                      <Play size={11} />
                      挑战
                    </button>
                    <button
                      type="button"
                      className="mini-action-btn secondary"
                      disabled={!canSweep}
                      onClick={() => {
                        const res = engine.sweepDungeon(d.id);
                        onMutate(res.ok ? undefined : res.message);
                      }}
                    >
                      <Zap size={11} />
                      扫荡
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {subTab === 'mine' && <MiningAndResearchPanel engine={engine} onMutate={onMutate} />}
      {subTab === 'village' && <VillagePanel engine={engine} onMutate={onMutate} />}
    </div>
  );
}

export function DungeonResultModal({
  info,
  onClose,
}: {
  info: DungeonResultModalInfo;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card compact" onClick={(e) => e.stopPropagation()}>
        <h3 className="offline-title">
          {info.victory ? `🎉 ${info.dungeonName} Lv.${info.level} 通关！` : `⚔️ ${info.dungeonName} 挑战失败`}
        </h3>
        <p className="offline-desc">
          {info.victory ? '丰厚战利品已自动入账！' : '先升级属性和装备，再来挑战吧！'}
        </p>

        {info.victory && (
          <div className="dungeon-reward-list">
            {info.gemsGained > 0 && (
              <div className="reward-chip gem">
                <Gem size={15} /> +{info.gemsGained} 钻石
              </div>
            )}
            {info.goldGained.gt(0) && (
              <div className="reward-chip gold">
                <Coins size={15} /> +{info.goldGained.format()} 金币
              </div>
            )}
            {info.crystalsGained > 0 && (
              <div className="reward-chip">💎 +{info.crystalsGained} 史莱姆水晶</div>
            )}
            {info.forksGained > 0 && (
              <div className="reward-chip">🍴 +{info.forksGained} 遗物叉子</div>
            )}
          </div>
        )}

        {info.bonusPulls.length > 0 && (
          <div className="gacha-result-grid" style={{ maxHeight: 190, width: '100%' }}>
            {info.bonusPulls.map((r, i) => {
              const rarity = RARITY_MAP[r.rarity];
              return (
                <div
                  key={`${r.id}-${i}`}
                  className="gacha-cell"
                  style={{ borderColor: rarity.border, background: rarity.bg }}
                >
                  <div className="gacha-cell-emoji">{r.icon}</div>
                  <div className="gacha-cell-name">{r.name}</div>
                </div>
              );
            })}
          </div>
        )}

        <button type="button" className="modal-confirm-btn full" onClick={onClose}>
          <Check size={15} />
          确定
        </button>
      </div>
    </div>
  );
}
