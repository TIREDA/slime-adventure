import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Coins,
  Download,
  FastForward,
  Gem,
  Lock,
  Music,
  RotateCcw,
  Settings,
  ShoppingBag,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundFX } from './audio/SoundFX';
import {
  AnySaveData,
  BattleEngine,
  BattleSnapshot,
  SkillId,
} from './core/BattleEngine';
import { getFeatureRule, isFeatureUnlocked } from './core/UnlockSystem';
import { SummonBatchSummary } from './core/CollectionSystem';
import {
  BuyMode,
  STAT_DEFINITIONS,
  StatKey,
  StatTier,
  calculatePurchasePlan,
  formatStatValue,
} from './core/GrowthSystem';
import { PoolType } from './data/catalog';
import { BLESSING_CATALOG } from './data/dungeons';
import { StageRenderer } from './render/StageCanvas';
import {
  EquipAndSkillPanel,
  GachaResultModal,
  GachaShopPanel,
  OfflineRewardModal,
} from './ui/CollectionPanels';
import { BlessingGlyph } from './ui/GameIcons';
import { DungeonPanel, DungeonResultModal, SlimeRosterPanel } from './ui/MetaPanels';
import { ShopModal } from './ui/ShopModal';

const SAVE_STORAGE_KEY = 'slime_adventure_save_v1';

type BottomTab = 'stats' | 'slimes' | 'equip' | 'dungeons' | 'gacha';

const MemoSlimeRosterPanel = memo(
  ({ engine, onMutate }: { engine: BattleEngine; onMutate: (msg?: string) => void; syncKey: string }) => (
    <SlimeRosterPanel engine={engine} onMutate={onMutate} />
  )
);

const MemoEquipAndSkillPanel = memo(
  ({ engine, onMutate }: { engine: BattleEngine; onMutate: (msg?: string) => void; syncKey: string }) => (
    <EquipAndSkillPanel engine={engine} onMutate={onMutate} />
  )
);

const MemoDungeonPanel = memo(
  ({ engine, onMutate }: { engine: BattleEngine; onMutate: (msg?: string) => void; syncKey: string }) => (
    <DungeonPanel engine={engine} onMutate={onMutate} />
  )
);

const MemoGachaShopPanel = memo(
  ({
    engine,
    gems,
    onPull,
    onDailyFreePull,
    onMutate,
  }: {
    engine: BattleEngine;
    gems: number;
    onPull: (pool: PoolType, pulls: 1 | 11 | 35) => void;
    onDailyFreePull: (pool: PoolType) => void;
    onMutate: (msg?: string) => void;
    syncKey: string;
  }) => (
    <GachaShopPanel
      engine={engine}
      gems={gems}
      onPull={onPull}
      onDailyFreePull={onDailyFreePull}
      onMutate={onMutate}
    />
  )
);

function encodeSaveBase64(raw: string): string {
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeSaveBase64(encoded: string): string {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function loadSavedData(): AnySaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AnySaveData;
    if (
      parsed &&
      (parsed.version === 1 ||
        parsed.version === 2 ||
        parsed.version === 3 ||
        parsed.version === 4 ||
        parsed.version === 5)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function App() {
  const engineRef = useRef<BattleEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new BattleEngine(loadSavedData());
  }

  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [snapshot, setSnapshot] = useState<BattleSnapshot>(() => engineRef.current!.getSnapshot());
  const [buyMode, setBuyMode] = useState<BuyMode>(1);
  const [statTier, setStatTier] = useState<StatTier>('basic');
  const [activeTab, setActiveTab] = useState<BottomTab>('stats');
  const [muted, setMuted] = useState(false);
  const [bgmOn, setBgmOn] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveCodeInput, setSaveCodeInput] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [gachaModal, setGachaModal] = useState<SummonBatchSummary | null>(null);
  const [panelRev, setPanelRev] = useState(0);

  const showToast = useCallback((msg?: string) => {
    if (!msg) return;
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2000);
  }, []);

  const persistNow = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(engine.exportSave()));
    } catch {
      // ignore
    }
  }, []);

  const refreshAndPersist = useCallback(
    (msg?: string) => {
      if (engineRef.current) {
        setSnapshot(engineRef.current.getSnapshot());
        setPanelRev((r) => r + 1);
        persistNow();
      }
      showToast(msg);
    },
    [persistNow, showToast]
  );

  useEffect(() => {
    const unlockAudio = () => {
      soundFX.unlock();
      window.removeEventListener('pointerdown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);

  useEffect(() => {
    const host = stageHostRef.current;
    const engine = engineRef.current;
    if (!host || !engine) return;

    const renderer = new StageRenderer(host, engine);
    void renderer.init();

    return () => {
      renderer.destroy();
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const uiTimer = window.setInterval(() => {
      if (document.hidden) return;
      setSnapshot(engine.getSnapshot());
    }, 125);

    const saveTimer = window.setInterval(persistNow, 5000);
    window.addEventListener('beforeunload', persistNow);
    const offUnlock = engine.events.on('featureUnlocked', ({ features }) => {
      const names = features.map((f) => f.name).join('、');
      showToast(`🎉 新功能解锁：${names}！`);
    });

    return () => {
      window.clearInterval(uiTimer);
      window.clearInterval(saveTimer);
      window.removeEventListener('beforeunload', persistNow);
      offUnlock();
    };
  }, [persistNow, showToast]);

  const stopHoldUpgrade = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopHoldUpgrade();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const triggerUpgrade = (key: StatKey) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.upgradeStat(key, buyMode)) {
      setSnapshot(engine.getSnapshot());
    }
  };

  const handlePressStart = (key: StatKey) => {
    stopHoldUpgrade();
    triggerUpgrade(key);
    holdTimerRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        triggerUpgrade(key);
      }, 75);
    }, 280);
  };

  const handleToggleSpeed = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.toggleSpeed();
    setSnapshot(engine.getSnapshot());
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
  };

  const handleToggleBgm = () => {
    const enabled = soundFX.toggleBgm();
    setBgmOn(enabled);
    showToast(enabled ? '奇幻 BGM 已开启' : 'BGM 已关闭');
  };

  const handleExportSaveCode = async () => {
    const raw = JSON.stringify(engineRef.current!.exportSave());
    const encoded = encodeSaveBase64(raw);
    setSaveCodeInput(encoded);
    try {
      await navigator.clipboard.writeText(encoded);
      showToast('存档码已复制到剪贴板！');
    } catch {
      showToast('已生成存档码，请手动复制');
    }
  };

  const handleImportSaveCode = () => {
    try {
      const decoded = decodeSaveBase64(saveCodeInput.trim());
      const parsed = JSON.parse(decoded) as AnySaveData;
      if (!parsed || typeof parsed.version !== 'number') {
        showToast('存档码格式无效');
        return;
      }
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(parsed));
      window.location.reload();
    } catch {
      showToast('存档码解析失败，请检查是否完整');
    }
  };

  const handleToggleAutoSkill = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.toggleAutoSkill();
    setSnapshot(engine.getSnapshot());
  };

  const handleCastSkill = (id: SkillId) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.castSkill(id)) {
      setSnapshot(engine.getSnapshot());
    }
  };

  const handleChallengeBoss = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.challengeBoss();
    setSnapshot(engine.getSnapshot());
  };

  const handleClaimQuest = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const reward = engine.claimQuestReward();
    if (reward > 0) {
      soundFX.playUpgrade();
      refreshAndPersist(`任务完成！获得 +${reward} 钻石`);
    }
  };

  const handlePullGacha = useCallback(
    (pool: PoolType, pulls: 1 | 11 | 35) => {
      const engine = engineRef.current;
      if (!engine) return;
      const summary = engine.pullGachaDetailed(pool, pulls);
      if (!summary) {
        showToast('钻石不足，推关、打副本、领任务或去商城补给');
        return;
      }
      soundFX.playUpgrade();
      setGachaModal(summary);
      refreshAndPersist();
    },
    [refreshAndPersist, showToast]
  );

  const handleDailyFreePull = useCallback(
    (pool: PoolType) => {
      const engine = engineRef.current;
      if (!engine) return;
      const summary = engine.pullDailyFreeGacha(pool);
      if (!summary) {
        showToast('今日该卡池免费抽已用完');
        return;
      }
      soundFX.playUpgrade();
      setGachaModal(summary);
      refreshAndPersist();
    },
    [refreshAndPersist, showToast]
  );

  const handleEnhanceFromGacha = useCallback(
    (pool: PoolType) => {
      const engine = engineRef.current;
      if (!engine) return;
      const res = engine.enhancePool(pool);
      if (res.upgradedLevels === 0 && res.mergedCount === 0) {
        refreshAndPersist('暂无可升级或 5 合 1 合成的条目');
      } else {
        refreshAndPersist(`一键强化完成：升 ${res.upgradedLevels} 级，5合1合成 ${res.mergedCount} 件！`);
      }
    },
    [refreshAndPersist]
  );

  const handleClaimOffline = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.claimOfflineReward()) {
      soundFX.playCoin();
      refreshAndPersist('离线挂机金币已入账');
    }
  };

  const handleResetSave = () => {
    if (!window.confirm('确定要清空当前存档并从 1-1 重新开始吗？')) return;
    localStorage.removeItem(SAVE_STORAGE_KEY);
    window.location.reload();
  };

  const engine = engineRef.current!;
  const combatPower = snapshot.stats.atk
    .mul((1 + snapshot.stats.critRate * (snapshot.stats.critDmg - 1)) * snapshot.stats.aspd * 10)
    .add(snapshot.stats.maxHp.mul(0.25))
    .floor();
  const hasEquipDot =
    engine.collection.hasAnyEnhanceable('equip') ||
    engine.collection.hasAnyEnhanceable('skill') ||
    engine.collection.hasAnyEnhanceable('companion');
  const hasDungeonDot = Object.values(engine.meta.dungeons).some((d) => d.keys > 0);
  const hasGachaDot = snapshot.gems >= 500;

  const isBossPhase = snapshot.phase === 'BOSS_FIGHT';
  const isDungeonPhase = snapshot.phase === 'DUNGEON_FIGHT' && snapshot.activeDungeon !== null;
  const progressPct = isDungeonPhase
    ? Math.max(0, Math.min(100, (snapshot.activeDungeon!.timer / snapshot.activeDungeon!.timeLimit) * 100))
    : isBossPhase
      ? Math.max(0, Math.min(100, (snapshot.bossTimer / snapshot.bossTimeLimit) * 100))
      : Math.max(0, Math.min(100, ((snapshot.waveIndex - 1) / snapshot.wavesPerStage) * 100));

  return (
    <div className="app-viewport">
      <div className="phone-shell">
        {/* 沉浸式战斗主舞台（顶部资源、进度条、祝福圆标、引导任务全部以原生手游浮层叠加） */}
        <section className="stage-hero-area">
          <div ref={stageHostRef} className="stage-canvas-host" />

          {/* 浮层 1：顶部透明资源与系统按钮 */}
          <header className="floating-top-bar">
            <div className="currency-group">
              <div className="currency-pill gold">
                <Coins size={14} />
                <span>{snapshot.gold.format()}</span>
              </div>
              <div className="currency-pill gem">
                <Gem size={14} />
                <span>{snapshot.gems}</span>
              </div>
              <button
                type="button"
                className="hud-chip-btn"
                onClick={() => {
                  if (!isFeatureUnlocked('shop', snapshot.maxStageReached)) {
                    showToast(getFeatureRule('shop').hint);
                    return;
                  }
                  setShopOpen(true);
                }}
                title="冒险商城"
              >
                {isFeatureUnlocked('shop', snapshot.maxStageReached) ? (
                  <ShoppingBag size={12} />
                ) : (
                  <Lock size={11} />
                )}
                商城
              </button>
            </div>

            <div className="hud-actions">
              <button
                type="button"
                className={`hud-chip-btn ${snapshot.speedMultiplier === 2 ? 'active' : ''}`}
                onClick={handleToggleSpeed}
                title="切换战斗倍速"
              >
                <FastForward size={12} />
                {snapshot.speedMultiplier}x
              </button>

              <div className="settings-menu-wrap">
                <button
                  type="button"
                  className={`hud-chip-btn ${settingsOpen ? 'active' : ''}`}
                  onClick={() => setSettingsOpen((v) => !v)}
                  title="系统设置"
                >
                  <Settings size={13} />
                </button>

                {settingsOpen && (
                  <>
                    <div className="settings-dismiss-layer" onClick={() => setSettingsOpen(false)} />
                    <div className="settings-dropdown">
                      <button type="button" className="settings-item" onClick={handleToggleBgm}>
                        <Music size={13} />
                        <span>背景音乐</span>
                        <em className={bgmOn && !muted ? 'on' : ''}>{bgmOn && !muted ? '开' : '关'}</em>
                      </button>
                      <button type="button" className="settings-item" onClick={handleToggleMute}>
                        {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                        <span>全部静音</span>
                        <em className={muted ? 'on' : ''}>{muted ? '开' : '关'}</em>
                      </button>
                      <button
                        type="button"
                        className="settings-item"
                        onClick={() => {
                          setSettingsOpen(false);
                          setSaveCodeInput('');
                          setSaveModalOpen(true);
                        }}
                      >
                        <Download size={13} />
                        <span>存档导入/导出</span>
                      </button>
                      <button
                        type="button"
                        className="settings-item"
                        onClick={() => {
                          setSettingsOpen(false);
                          const msg = engine.simulateNextDay();
                          refreshAndPersist(msg);
                        }}
                      >
                        <FastForward size={13} />
                        <span>模拟次日刷新(测试)</span>
                      </button>
                      <button
                        type="button"
                        className="settings-item danger"
                        onClick={() => {
                          setSettingsOpen(false);
                          handleResetSave();
                        }}
                      >
                        <RotateCcw size={13} />
                        <span>重置存档</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* 浮层 2：中上居中关卡/副本进度胶囊 */}
          <div className="floating-stage-pill">
            {isDungeonPhase ? (
              <div className="stage-capsule dungeon">
                <span className="capsule-tag">{snapshot.activeDungeon!.name}</span>
                <div className="capsule-track">
                  <div className="capsule-fill boss" style={{ width: `${progressPct}%` }} />
                  <span className="capsule-num">{snapshot.activeDungeon!.timer.toFixed(1)}s</span>
                </div>
                <button
                  type="button"
                  className="capsule-cta"
                  onClick={() => {
                    engine.exitDungeon();
                    refreshAndPersist('已退出副本');
                  }}
                >
                  退出
                </button>
              </div>
            ) : (
              <div className="stage-capsule">
                <span className="capsule-tag">
                  {snapshot.themeName} {snapshot.stageLabel}
                </span>
                {snapshot.isLooping ? (
                  <button type="button" className="capsule-cta boss" onClick={handleChallengeBoss}>
                    挑战 BOSS
                  </button>
                ) : (
                  <div className="capsule-track">
                    <div
                      className={`capsule-fill ${isBossPhase ? 'boss' : ''}`}
                      style={{ width: `${progressPct}%` }}
                    />
                    <span className="capsule-num">
                      {isBossPhase
                        ? `BOSS ${snapshot.bossTimer.toFixed(1)}s`
                        : `${snapshot.waveIndex}/${snapshot.wavesPerStage}`}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 浮层 2.5：左上实时总战力（CP）徽章 */}
          <div className="floating-cp-badge" title="综合战斗力">
            <span className="cp-label">战力</span>
            <span className="cp-val">{combatPower.format()}</span>
          </div>

          {/* 浮层 3：右上侧三大祝福精致滴胶微标（避让怪物路径） */}
          <div className="floating-blessings">
            {BLESSING_CATALOG.map((b) => {
              const st = engine.meta.blessings[b.id];
              const active = st.remainingSec > 0;
              const mins = Math.ceil(st.remainingSec / 60);
              const pct = Math.round((b.baseBonus + (st.level - 1) * b.perLevelBonus) * 100);
              const artSrc =
                b.id === 'atk'
                  ? '/assets/icons/stat-atk.png'
                  : b.id === 'aspd'
                    ? '/assets/icons/stat-aspd.png'
                    : null;
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`bless-orb ${active ? 'active' : ''}`}
                  style={{
                    borderColor: active ? b.accentColor : '#ffffff',
                    boxShadow: active
                      ? `0 0 0 2px ${b.accentColor}44, 0 4px 12px rgba(74,53,39,0.18)`
                      : undefined,
                  }}
                  title={`${b.name} +${pct}%`}
                  onClick={() => {
                    engine.activateBlessing(b.id);
                    refreshAndPersist(`${b.name} Lv.${engine.meta.blessings[b.id].level} 已激活 (+${pct}%)`);
                  }}
                >
                  {artSrc ? (
                    <img src={artSrc} alt={b.name} className="bless-orb-img" draggable={false} />
                  ) : (
                    <BlessingGlyph id={b.id} size={22} />
                  )}
                  <span
                    className={`bless-orb-pill ${active ? 'on' : ''}`}
                    style={active ? { background: b.accentColor } : undefined}
                  >
                    {active ? `${mins}m` : '+'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 浮层 4：左下角悬浮任务小卡（不占纵向整行） */}
          <button
            type="button"
            className={`floating-quest-chip ${snapshot.quest.completed ? 'completed' : ''}`}
            onClick={handleClaimQuest}
          >
            <Trophy size={13} color={snapshot.quest.completed ? '#fef08a' : '#f59e0b'} />
            <span className="fq-text">
              {snapshot.quest.title} ({snapshot.quest.progress}/{snapshot.quest.target})
            </span>
            <span className="fq-reward">
              <Gem size={10} />+{snapshot.quest.gemReward}
            </span>
          </button>

          {snapshot.rageActive && <div className="rage-badge">狂暴强化中</div>}
          {toastMsg && <div className="stage-toast">{toastMsg}</div>}
        </section>

        {/* 紧凑原生手游 6 槽快捷技能坞（未满槽位显示凹槽锁孔，增强收集欲） */}
        <section className="skill-dock">
          <div className="skill-dock-slots">
            {Array.from({ length: 6 }).map((_, slotIdx) => {
              const skill = snapshot.skills[slotIdx];
              if (!skill) {
                return (
                  <button
                    key={`empty-${slotIdx}`}
                    type="button"
                    className="dock-slot empty"
                    onClick={() => setActiveTab('equip')}
                    title="抽卡解锁更多技能后点击装配"
                  >
                    <Lock size={14} opacity={0.35} />
                  </button>
                );
              }
              const cdPct = Math.max(0, Math.min(100, (skill.remaining / skill.cooldown) * 100));
              const isReady = skill.remaining <= 0;
              return (
                <button
                  key={skill.id}
                  type="button"
                  className={`dock-slot ${isReady ? 'ready' : ''}`}
                  style={{ borderColor: isReady ? skill.accentColor : 'rgba(255,255,255,0.14)' }}
                  onClick={() => handleCastSkill(skill.id)}
                  title={skill.name}
                >
                  <img
                    src={`/assets/icons/skill-${skill.id}.png`}
                    alt={skill.name}
                    className="dock-icon-img"
                    draggable={false}
                  />
                  {!isReady && (
                    <div className="dock-cd" style={{ height: `${cdPct}%` }}>
                      <span>{skill.remaining.toFixed(0)}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`dock-auto-btn ${snapshot.autoSkill ? 'active' : ''}`}
            onClick={handleToggleAutoSkill}
          >
            AUTO
          </button>
        </section>

        {/* 底部主养成工作区（高留白、原版 2x3 无滚动属性网格） */}
        <main className="bottom-panel">
          {activeTab === 'stats' && (
            <>
              <div className="panel-toolbar growth-toolbar">
                <div className="buy-mode-group" aria-label="能力成长" role="group">
                  {(['basic', 'advanced'] as StatTier[]).map((tier) => (
                    <button
                      key={tier}
                      aria-pressed={statTier === tier}
                      type="button"
                      className={`buy-mode-btn ${statTier === tier ? 'active' : ''}`}
                      onClick={() => setStatTier(tier)}
                    >
                      {tier === 'basic' ? '基础' : '进阶'}
                    </button>
                  ))}
                </div>
                <div className="buy-mode-group">
                  {([1, 10, 100, 'MAX'] as BuyMode[]).map((mode) => (
                    <button
                      key={String(mode)}
                      aria-pressed={buyMode === mode}
                      type="button"
                      className={`buy-mode-btn ${buyMode === mode ? 'active' : ''}`}
                      onClick={() => setBuyMode(mode)}
                    >
                      {mode === 'MAX' ? 'MAX' : `×${mode}`}
                    </button>
                  ))}
                </div>
              </div>

              {statTier === 'advanced' && !isFeatureUnlocked('advancedGrowth', snapshot.maxStageReached) && (
                <div className="panel-hint">{getFeatureRule('advancedGrowth').hint}</div>
              )}
              <div className="stats-grid-2x3">
                {STAT_DEFINITIONS.filter((d) => d.tier === statTier).map((def) => {
                  const lv = snapshot.statLevels[def.key];
                  const locked =
                    def.tier === 'advanced' && !isFeatureUnlocked('advancedGrowth', snapshot.maxStageReached);
                  const plan = calculatePurchasePlan(def.key, lv, snapshot.gold, buyMode);

                  return (
                    <div key={def.key} className="stat-tile">
                      <div className="stat-tile-top">
                        <div className="stat-tile-icon-wrap">
                          <img
                            src={`/assets/icons/stat-${def.key}.png`}
                            alt={def.name}
                            className="stat-tile-img"
                            draggable={false}
                          />
                        </div>
                        <div className="stat-tile-meta">
                          <div className="stat-tile-head">
                            <span className="stat-name">{def.name}</span>
                            <span className="stat-lv">Lv.{lv}</span>
                          </div>
                          <div className="stat-tile-val">{formatStatValue(def.key, snapshot.stats)}</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`tile-upgrade-btn ${plan.canAfford && !plan.isMaxed ? 'shimmer-cta' : ''}`}
                        disabled={locked || !plan.canAfford || plan.isMaxed}
                        onPointerDown={() => handlePressStart(def.key)}
                        onPointerUp={stopHoldUpgrade}
                        onPointerLeave={stopHoldUpgrade}
                        onPointerCancel={stopHoldUpgrade}
                      >
                        {plan.isMaxed ? (
                          <span>MAX</span>
                        ) : (
                          <>
                            <span className="tile-up-lv">
                              {plan.levelsToBuy > 1 ? `+${plan.levelsToBuy}` : '升级'}
                            </span>
                            <span className="tile-up-cost">
                              <Coins size={12} />
                              {plan.cost.format()}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'slimes' && (
            <MemoSlimeRosterPanel
              engine={engine}
              onMutate={refreshAndPersist}
              syncKey={`${panelRev}-${snapshot.crystals}-${snapshot.gems}`}
            />
          )}
          {activeTab === 'equip' && (
            <MemoEquipAndSkillPanel
              engine={engine}
              onMutate={refreshAndPersist}
              syncKey={`${panelRev}-${snapshot.forks}-${snapshot.gems}`}
            />
          )}
          {activeTab === 'dungeons' && (
            <MemoDungeonPanel
              engine={engine}
              onMutate={refreshAndPersist}
              syncKey={`${panelRev}-${snapshot.gems}-${snapshot.crystals}-${snapshot.forks}`}
            />
          )}
          {activeTab === 'gacha' && (
            <MemoGachaShopPanel
              engine={engine}
              gems={snapshot.gems}
              onPull={handlePullGacha}
              onDailyFreePull={handleDailyFreePull}
              onMutate={refreshAndPersist}
              syncKey={`${panelRev}-${snapshot.gems}`}
            />
          )}
        </main>

        {/* 原生手游 5 Tab 底部导航 */}
        <nav className="tab-bar tab-bar-5" aria-label="游戏菜单">
          <button
            type="button"
            aria-current={activeTab === 'stats' ? 'page' : undefined}
            className={`tab-item ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <img className="nav-art" src="/assets/icons/nav-stats.png" alt="" draggable={false} />
            <span>属性</span>
          </button>
          <button
            type="button"
            aria-current={activeTab === 'slimes' ? 'page' : undefined}
            className={`tab-item ${activeTab === 'slimes' ? 'active' : ''}`}
            onClick={() => setActiveTab('slimes')}
          >
            <img className="nav-art" src="/assets/icons/nav-slimes.png" alt="" draggable={false} />
            <span>史莱姆</span>
          </button>
          <button
            type="button"
            aria-current={activeTab === 'equip' ? 'page' : undefined}
            className={`tab-item ${activeTab === 'equip' ? 'active' : ''}`}
            onClick={() => setActiveTab('equip')}
          >
            {hasEquipDot && <span className="red-dot" />}
            <img className="nav-art" src="/assets/icons/nav-equip.png" alt="" draggable={false} />
            <span>装备</span>
          </button>
          <button
            type="button"
            aria-current={activeTab === 'dungeons' ? 'page' : undefined}
            className={`tab-item ${activeTab === 'dungeons' ? 'active' : ''}`}
            onClick={() => {
              if (!isFeatureUnlocked('dungeons', snapshot.maxStageReached)) {
                showToast(getFeatureRule('dungeons').hint);
                return;
              }
              setActiveTab('dungeons');
            }}
          >
            {isFeatureUnlocked('dungeons', snapshot.maxStageReached) && hasDungeonDot && (
              <span className="red-dot" />
            )}
            <img className="nav-art" src="/assets/icons/nav-adventure.png" alt="" draggable={false} />
            {!isFeatureUnlocked('dungeons', snapshot.maxStageReached) && (
              <Lock className="nav-lock" size={15} aria-label="未解锁" />
            )}
            <span>冒险</span>
          </button>
          <button
            type="button"
            aria-current={activeTab === 'gacha' ? 'page' : undefined}
            className={`tab-item ${activeTab === 'gacha' ? 'active' : ''}`}
            onClick={() => {
              if (!isFeatureUnlocked('gacha', snapshot.maxStageReached)) {
                showToast(getFeatureRule('gacha').hint);
                return;
              }
              setActiveTab('gacha');
            }}
          >
            {isFeatureUnlocked('gacha', snapshot.maxStageReached) && hasGachaDot && (
              <span className="red-dot" />
            )}
            <img className="nav-art" src="/assets/icons/nav-summon.png" alt="" draggable={false} />
            {!isFeatureUnlocked('gacha', snapshot.maxStageReached) && (
              <Lock className="nav-lock" size={15} aria-label="未解锁" />
            )}
            <span>召唤</span>
          </button>
        </nav>

        {/* 抽卡结果弹窗 */}
        {gachaModal && (
          <GachaResultModal
            results={gachaModal.items}
            pool={gachaModal.pool}
            gems={snapshot.gems}
            animationTier={gachaModal.animationTier}
            hasFakeout={gachaModal.hasFakeout}
            fastMode={engine.summon.fastMode}
            onPullAgain={handlePullGacha}
            onEnhancePool={handleEnhanceFromGacha}
            onClose={() => setGachaModal(null)}
          />
        )}

        {/* 副本结算弹窗 */}
        {snapshot.lastDungeonResult && (
          <DungeonResultModal
            info={snapshot.lastDungeonResult}
            onClose={() => {
              engine.clearDungeonResult();
              refreshAndPersist();
            }}
          />
        )}

        {/* 商业化商城验证弹窗 */}
        {shopOpen && (
          <ShopModal
            engine={engine}
            maxStageReached={snapshot.maxStageReached}
            onMutate={refreshAndPersist}
            onClose={() => setShopOpen(false)}
          />
        )}

        {/* 离线挂机宝箱弹窗 */}
        {snapshot.pendingOfflineReward && (
          <OfflineRewardModal info={snapshot.pendingOfflineReward} onClaim={handleClaimOffline} />
        )}

        {/* 存档码导出 / 导入弹窗 */}
        {saveModalOpen && (
          <div className="modal-backdrop" onClick={() => setSaveModalOpen(false)}>
            <div className="modal-card compact" onClick={(e) => e.stopPropagation()}>
              <h3 className="offline-title">存档备份与迁移</h3>
              <p className="offline-desc">可导出当前存档码跨设备备份，或粘贴已有存档码一键恢复进度。</p>
              <textarea
                className="save-textarea"
                rows={4}
                placeholder="点击「导出存档码」生成，或在此粘贴存档码..."
                value={saveCodeInput}
                onChange={(e) => setSaveCodeInput(e.target.value)}
              />
              <div className="modal-footer" style={{ width: '100%' }}>
                <button type="button" className="mini-action-btn secondary" onClick={handleExportSaveCode}>
                  导出并复制
                </button>
                <button
                  type="button"
                  className="modal-confirm-btn"
                  disabled={!saveCodeInput.trim()}
                  onClick={handleImportSaveCode}
                >
                  导入存档
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default App;
