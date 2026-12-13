import { useState } from 'react';
import { blessings, Check, Coins, Crystal, Dices, Fork, Gift, Ore, Pickaxe, Sparkles, Stone, Trophy, Gem, KeyRound, Lock, Play, RefreshCw, Zap } from './GameIcons';
import { BattleEngine, DungeonResultModalInfo } from '../core/BattleEngine';
import { LEADERBOARD_META, LeaderboardId } from '../core/LeaderboardSystem';
import { getFeatureRule, isFeatureUnlocked } from '../core/UnlockSystem';
import { RARITY_MAP } from '../data/catalog';
import { BLESSING_CATALOG, DUNGEON_CATALOG } from '../data/dungeons';
import { FRAGMENTS_REQUIRED, SKILL_EFFECTS, SLIME_CATALOG, getSlimeAttack, getSlimeUpgradeCrystalCost } from '../data/slimes';
import { RelicPanel, TraitsPanel } from './EndgamePanels';
import { LoadoutBar } from './LoadoutBar';
import { collectionArt } from './collectionArt';
import { EventShopDrawer } from './minigames/EventShopDrawer';
import type { MinigameId } from './minigames/MinigameOverlay';
import {
  getDailyTrialInfo,
  getTowerBossRule,
  getUtc8Weekday,
} from '../core/EventScheduler';

interface MetaPanelProps {
  engine: BattleEngine;
  onMutate: (toast?: string) => void;
  onOpenMinigame?: (id: MinigameId) => void;
}

export function BlessingStrip({ engine, onMutate }: MetaPanelProps) {
  return (
    <div className="blessing-strip">
      {BLESSING_CATALOG.map((b) => {
        const Blessing = blessings[b.id];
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
            <Blessing />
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
  const [selected, select] = useState<0 | 1>(0);
  const assists = engine.meta.assists;

  return (
    <div className="subpanel-wrap">
      <LoadoutBar engine={engine} onMutate={onMutate} />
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
            ? <><Crystal /> 水晶 {engine.meta.crystals}</>
            : subTab === 'relics'
              ? <><Fork /> 叉子 {engine.meta.forks}</>
              : <><Dices /> 特性点 {engine.endgame.traitPoints}</>}
        </div>
      </div>

      {subTab === 'roster' && (
        <>
          <div className="bonus-summary-bar">
            <span>全员持有攻击 +{Math.round((bonuses.atkMult - 1) * 100)}%</span>
            <span>全员持有血量 +{Math.round((bonuses.hpMult - 1) * 100)}%</span>
          </div>

          <div className="panel-scroll">
            <div className="legion-slots">
              {([0, 1] as const).map(slot => {
                const member = SLIME_CATALOG.find(s => s.id === assists[slot]);
                return (
                  <button key={slot} type="button" disabled={!engine.canAssist(slot)}
                    aria-pressed={selected === slot && engine.canAssist(slot)}
                    onClick={() => select(slot)}>
                    助战 {slot + 1} · {engine.canAssist(slot) ? member?.name ?? '待上阵' : slot ? '通关 3-10' : '通关 1-10'}
                  </button>
                );
              })}
            </div>
            <div className="legion-help">选择槽位后安排助战，每 12 秒释放一次大招，造成 70% 伤害。</div>
            {SLIME_CATALOG.map((def) => {
              const st = engine.meta.slimes[def.id];
              const isActive = engine.meta.activeSlimeId === def.id;
              const upgCost = getSlimeUpgradeCrystalCost(st.level);
              const ownedAtkPct = Math.round(getSlimeAttack(def, st.level) * 100);
              const slot = assists.indexOf(def.id);
              const breakthrough = st.level < 100 && (st.level + 1) % 20 === 0;

              return (
                <div key={def.id} className={`slime-card ${isActive ? 'active' : ''} ${st.unlocked ? '' : 'locked'}`}>
                  <div className="slime-avatar" style={{ borderColor: def.rarityColor }}>
                    <img
                      src={`/assets/icons/slime-${def.id}.png`}
                      alt={def.name}
                      className="slime-avatar-img"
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
                      {def.skillName} · {def.skillCooldown} 秒 · 攻击 ×{(def.skillMultiplier * (1 + (st.level - 1) * 0.08)).toFixed(1)}
                      {SKILL_EFFECTS[def.id] && ' · ' + SKILL_EFFECTS[def.id]}
                    </div>
                    <div className="slime-bonus-line">持有攻击 +{ownedAtkPct}% {st.level >= 20 && ` · 突破 ${Math.min(5, Math.floor(st.level / 20))}/5`}</div>
                  </div>

                  <div className="slime-actions">
                    {!st.unlocked && !def.unlockGems ? (
                      <span className="legion-source">
                        {def.source}
                        {(def.id === 'bat' || def.id === 'priest') && <><br />{engine.meta.fragments[def.id]}/{FRAGMENTS_REQUIRED}</>}
                      </span>
                    ) : !st.unlocked ? (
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
                          disabled={st.level >= 200 || engine.meta.crystals < upgCost}
                          onClick={() => {
                            if (engine.upgradeSlime(def.id)) {
                              onMutate(`【${def.name}】升至 Lv.${engine.meta.slimes[def.id].level}！`);
                            }
                          }}
                        >
                          {st.level >= 200 ? '已满级' : <>{breakthrough ? '突破' : '升级'} <Crystal />{upgCost.toLocaleString('en', { notation: 'compact' })}</>}
                        </button>
                        {!isActive && engine.canAssist(0) && (
                          <button type="button" className="mini-action-btn secondary"
                            onClick={() => {
                              const remove = slot === 0 || slot === 1;
                              if (engine.setAssist(remove ? slot : selected, remove ? null : def.id)) {
                                onMutate(remove ? '已撤下助战' : def.name + ' 已加入助战');
                              }
                            }}>
                            {slot >= 0 ? '撤下 ' + (slot + 1) : '助战 ' + (selected + 1)}
                          </button>
                        )}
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

export function DungeonPanel({ engine, onMutate, onOpenMinigame }: MetaPanelProps) {
  const [subTab, setSubTab] = useState<'dungeons' | 'tower' | 'events'>('dungeons');
  const [boardTab, setBoardTab] = useState<LeaderboardId>('tower_season');
  const [shopOpen, setShopOpen] = useState(false);
  const es = engine.eventScheduler;
  const eg = engine.endgame;
  const day = es.getCurrentDayIndex();
  const weekday = getUtc8Weekday(day);
  const trialInfo = getDailyTrialInfo(weekday);
  const towerRule = getTowerBossRule(es.towerFloor);
  const towerSeason = es.getTowerSeasonInfo();
  const boardView = engine.getLeaderboardView(boardTab);
  const weeklyEv = es.getActiveWeeklyEvent();
  const biweeklyTheme = es.getActiveBiweeklyTheme();
  const mineUnlocked = isFeatureUnlocked('relics', engine.maxStageReached);
  const villagePending = eg.getVillagePending();

  return (
    <div className="subpanel-wrap">
      <div className="panel-toolbar">
        <div className="subtab-pills adventure-tabs">
          <button
            type="button"
            className={`subtab-pill ${subTab === 'dungeons' ? 'active' : ''}`}
            onClick={() => setSubTab('dungeons')}
          >
            日常副本
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'tower' ? 'active' : ''}`}
            onClick={() => setSubTab('tower')}
          >
            魔塔试炼
          </button>
          <button
            type="button"
            className={`subtab-pill ${subTab === 'events' ? 'active' : ''}`}
            onClick={() => setSubTab('events')}
          >
            活动中心
          </button>
        </div>

        {subTab === 'dungeons' && (
          <button
            type="button"
            className="mini-action-btn secondary"
            onClick={() => {
              engine.refillDungeonKeys();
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
            <span><Crystal /> 水晶 {engine.meta.crystals}</span>
            <span><Fork /> 叉子 {engine.meta.forks}</span>
            <span><Ore /> 矿石 {engine.endgame.ore}</span>
          </div>

          <div className="panel-scroll">
            {DUNGEON_CATALOG.map((d) => {
              const prog = engine.meta.dungeons[d.id];
              const canSweep = prog.level > 1 && prog.keys > 0 && !engine.activeDungeon;

              return (
                <div key={d.id} className="dungeon-card">
                  <div className="dungeon-icon" style={{ background: d.accentColor }}>
                    <img src={`/assets/icons/dungeon-${d.id}.png`} alt="" width={42} />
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

      {subTab === 'tower' && (
        <div className="panel-scroll">
          <div className="bonus-summary-bar">
            <span>当前层数 {es.towerFloor}/1000</span>
            <span><Sparkles /> 神话碎片 {es.mythicShards}/10</span>
          </div>
          <div className="dungeon-card">
            <div className="dungeon-info">
              <div className="dungeon-head">
                <span className="dungeon-name">无尽深渊魔塔 · 第 {es.towerFloor} 层</span>
              </div>
              <div className="dungeon-sub">
                {towerRule.ruleName}：{towerRule.ruleDesc}（推荐主线第 {towerRule.recommendedStage} 关）
              </div>
            </div>
            <button
              type="button"
              className="mini-action-btn primary"
              onClick={() => onMutate(engine.challengeTowerFloor().msg)}
            >
              挑战
            </button>
          </div>
          <div className="dungeon-card">
            <div className="dungeon-info">
              <div className="dungeon-head">
                <span className="dungeon-name">每日轮换 · {trialInfo.name}</span>
              </div>
              <div className="dungeon-sub">
                {trialInfo.bonusDesc}｜奖励：{trialInfo.rewardLabel}
              </div>
            </div>
            <button
              type="button"
              className="mini-action-btn primary"
              disabled={es.trialClearedDay === day}
              onClick={() => onMutate(engine.challengeDailyTrial().msg)}
            >
              {es.trialClearedDay === day ? '已通关' : '挑战'}
            </button>
          </div>
          {/* 14 天魔塔赛季冲刺 */}
          <div className="dungeon-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
            <div className="dungeon-head">
              <span className="dungeon-name">赛季词缀 · {towerSeason.affix.name}</span>
              <span className="gacha-lv-badge">本期推进 +{towerSeason.seasonProgress} 层</span>
            </div>
            <div className="dungeon-sub">{towerSeason.affix.desc}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {towerSeason.milestones.map((ms, idx) => {
                const claimed = towerSeason.claimed.includes(idx);
                const ready = towerSeason.seasonProgress >= ms.deltaFloors;
                return (
                  <button
                    key={ms.deltaFloors}
                    type="button"
                    className={`mini-action-btn ${ready && !claimed ? 'primary' : 'secondary'}`}
                    disabled={!ready || claimed}
                    onClick={() => onMutate(engine.claimTowerSeasonMilestone(idx).msg)}
                  >
                    +{ms.deltaFloors}层 {claimed ? <Check /> : `(${ms.gems}钻)`}
                  </button>
                );
              })}
            </div>
          </div>
          {/* 轻量异步赛季排行榜（50 人小组赛） */}
          <div className="dungeon-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
            <div className="dungeon-head">
              <span className="dungeon-name">
                <Trophy /> {boardView.meta.name}（{boardView.tierLabel}）
              </span>
              <span className="gacha-lv-badge">
                第 {boardView.playerEntry.rank} 名 · {boardView.playerEntry.score} {boardView.meta.unitLabel}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(['tower_season', 'biweekly_event', 'world_boss'] as LeaderboardId[]).map((bid) => (
                <button
                  key={bid}
                  type="button"
                  className={`mini-action-btn ${boardTab === bid ? 'primary' : 'secondary'}`}
                  onClick={() => setBoardTab(bid)}
                >
                  {LEADERBOARD_META[bid].name.replace('榜', '')}
                </button>
              ))}
              <button
                type="button"
                className="mini-action-btn primary"
                disabled={boardView.claimedThisPeriod}
                onClick={() => onMutate(engine.claimLeaderboardReward(boardTab).msg)}
              >
                {boardView.claimedThisPeriod
                  ? '本期已结算'
                  : `领结算奖（${boardView.previewReward.tierLabel}）`}
              </button>
            </div>
            <div className="dungeon-sub">
              前 5 名：
              {boardView.entries
                .slice(0, 5)
                .map((e) => `#${e.rank} ${e.nickname}(${e.score})`)
                .join(' ｜ ')}
            </div>
          </div>
        </div>
      )}
      {subTab === 'events' && (
        <div className="panel-scroll">
          <div className="bonus-summary-bar">
            <span><Zap /> 行动点 {es.diceCount}</span>
            <span><Coins /> 活动币 {es.eventTokens}</span>
            <span><Ore /> 蓝矿石 {eg.ore}</span>
          </div>

          {/* 14 天周期主题活动（点击打开独立小游戏页面） */}
          <div className="dungeon-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
            <img
              key={biweeklyTheme.type}
              src={`/assets/event-${biweeklyTheme.type}.webp`}
              alt=""
              style={{ display: 'block', width: '100%', aspectRatio: '4 / 1', borderRadius: 10 }}
              onError={({ currentTarget }) => { currentTarget.style.display = 'none'; }}
            />
            <div className="dungeon-head">
              <span className="dungeon-name">【14天主题】{biweeklyTheme.name}</span>
              <span className="gacha-lv-badge">
                {biweeklyTheme.type === 'star_monopoly' && `第 ${es.monopolyLap + 1} 圈`}
                {biweeklyTheme.type === 'deep_sea_flip' && `第 ${es.flipRound} 轮`}
                {biweeklyTheme.type === 'goblin_festival' && `讨伐 ${es.goblinKills}`}
                {biweeklyTheme.type === 'dragon_celebration' && `已孵化 ${es.dragonHatchedCount}`}
              </span>
            </div>
            <div className="dungeon-sub">{biweeklyTheme.desc}</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="mini-action-btn primary"
                style={{ flex: 1 }}
                onClick={() => onOpenMinigame?.(biweeklyTheme.type)}
              >
                <Play size={12} /> 进入独立小游戏
              </button>
              <button
                type="button"
                className="mini-action-btn secondary"
                onClick={() => setShopOpen(true)}
              >
                <Gift size={12} /> 活动商店
              </button>
            </div>
          </div>

          {/* 常驻休闲小游戏专区（挖矿 + 村落） */}
          <div className="dungeon-card">
            <div className="dungeon-info">
              <div className="dungeon-head">
                <span className="dungeon-name">地下秘境挖矿</span>
                <span className="gacha-lv-badge">第 {eg.mineDepth} 层</span>
              </div>
              <div className="dungeon-sub">
                非战斗益智掘金 · 镐子 {eg.pickaxes} / 炸弹 {eg.bombs} / 钻头 {eg.drills}（含科研树）
              </div>
            </div>
            <button
              type="button"
              className="mini-action-btn primary"
              onClick={() => {
                if (!mineUnlocked) {
                  onMutate(getFeatureRule('relics').hint);
                  return;
                }
                onOpenMinigame?.('mine');
              }}
            >
              {!mineUnlocked ? <Lock size={11} /> : <Pickaxe size={12} />}
              进入挖矿
            </button>
          </div>

          <div className="dungeon-card">
            <div className="dungeon-info">
              <div className="dungeon-head">
                <span className="dungeon-name">史莱姆战利品村落</span>
                <span className="gacha-lv-badge">挂机 {villagePending.minutes} 分</span>
              </div>
              <div className="dungeon-sub">
                独立建筑收菜与蓝矿石扩建（无需战斗即可持续产出资源）
              </div>
            </div>
            <button
              type="button"
              className="mini-action-btn secondary"
              onClick={() => {
                if (!mineUnlocked) {
                  onMutate(getFeatureRule('relics').hint);
                  return;
                }
                onOpenMinigame?.('village');
              }}
            >
              {!mineUnlocked ? <Lock size={11} /> : <Sparkles size={12} />}
              进入村落
            </button>
          </div>

          {/* 4 周循环狂欢周 */}
          <div className="dungeon-card">
            <div className="dungeon-info">
              <div className="dungeon-head">
                <span className="dungeon-name">【周活动】{weeklyEv.name}</span>
                <span className="gacha-lv-badge">积分 {es.weeklyScore}</span>
              </div>
              <div className="dungeon-sub">{weeklyEv.desc}</div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
                {weeklyEv.milestones.map((ms, idx) => {
                  const claimed = es.weeklyClaimed.includes(idx);
                  const ready = !claimed && es.weeklyScore >= ms.target;
                  return (
                    <button
                      key={ms.target}
                      type="button"
                      className={`mini-action-btn ${ready ? 'primary' : 'secondary'}`}
                      disabled={!ready}
                      onClick={() => onMutate(engine.claimWeeklyMilestone(idx).msg)}
                    >
                      {claimed ? <><Check />{ms.target}</> : <>{ms.target}档 <Gem />{ms.gems}</>}
                    </button>
                  );
                })}
                {weeklyEv.type === 'mine_gold_rush' && (
                  <button
                    type="button"
                    className="mini-action-btn primary"
                    onClick={() => {
                      if (!mineUnlocked) {
                        onMutate(getFeatureRule('relics').hint);
                        return;
                      }
                      onOpenMinigame?.('mine');
                    }}
                  >
                    前往挖矿
                  </button>
                )}
                {weeklyEv.type === 'world_boss' && (
                  <button
                    type="button"
                    className="mini-action-btn primary"
                    disabled={es.worldBossAttemptsToday <= 0}
                    onClick={() => onMutate(engine.challengeWorldBoss().msg)}
                  >
                    讨伐 ({es.worldBossAttemptsToday}/3)
                  </button>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '4px 0' }}>
            <button type="button" className="mini-action-btn secondary" onClick={() => onMutate(engine.debugSimulateNextDay())}>
              调试:模拟次日
            </button>
            <button type="button" className="mini-action-btn secondary" onClick={() => onMutate(engine.debugSwitchNextWeek())}>
              调试:切下一周
            </button>
            <button type="button" className="mini-action-btn secondary" onClick={() => onMutate(engine.debugSwitchNextBiweek())}>
              调试:切下一主题
            </button>
          </div>

          {shopOpen && (
            <EventShopDrawer engine={engine} onMutate={onMutate} onClose={() => setShopOpen(false)} />
          )}
        </div>
      )}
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
          {info.victory ? `${info.dungeonName} Lv.${info.level} 通关！` : `${info.dungeonName} 挑战失败`}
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
            {info.fragmentReward && <div className="reward-chip">{info.fragmentReward}</div>}
            {info.crystalsGained > 0 && (
              <div className="reward-chip"><Crystal /> +{info.crystalsGained} 史莱姆水晶</div>
            )}
            {info.forksGained > 0 && (
              <div className="reward-chip"><Fork /> +{info.forksGained} 遗物叉子</div>
            )}
            {(info.reforgeStonesGained ?? 0) > 0 && (
              <div className="reward-chip"><Stone /> +{info.reforgeStonesGained} 装备重铸石</div>
            )}
            {(info.traitPointsGained ?? 0) > 0 && (
              <div className="reward-chip"><Dices /> +{info.traitPointsGained} 特性洗练点</div>
            )}
            {(info.companionTicketsGained ?? 0) > 0 && (
              <div className="reward-chip"><Gift /> +{info.companionTicketsGained} 同伴召唤券</div>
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
                  <img className="gacha-cell-art" src={collectionArt(r.pool, r.id)} alt="" />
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
