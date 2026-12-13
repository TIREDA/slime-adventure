import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Coins,
  Download,
  FastForward,
  Lock,
  Music,
  RotateCcw,
  Volume2,
  VolumeX,
} from './ui/GameIcons';
import { isSupportedSave } from './core/SaveProtocol';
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
import { DungeonPanel, DungeonResultModal, SlimeRosterPanel } from './ui/MetaPanels';
import { AchievementModal, AchievementModalTab } from './ui/AchievementModal';
import { BattleAnalyticsModal } from './ui/BattleAnalyticsModal';
import { ShopModal, type ShopTab } from './ui/ShopModal';
import { MinigameOverlay, type MinigameId } from './ui/minigames/MinigameOverlay';
import { BigNumber } from './core/BigNumber';

const SAVE_STORAGE_KEY = 'slime_adventure_save_v1';

type BottomTab = 'stats' | 'slimes' | 'equip' | 'dungeons';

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
  ({
    engine,
    onMutate,
    onOpenMinigame,
  }: {
    engine: BattleEngine;
    onMutate: (msg?: string) => void;
    onOpenMinigame: (id: MinigameId) => void;
    syncKey: string;
  }) => <DungeonPanel engine={engine} onMutate={onMutate} onOpenMinigame={onOpenMinigame} />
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
    const parsed: unknown = JSON.parse(raw);
    return isSupportedSave(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function QuestChip({ quest, paused, onAction }: {
  quest: BattleSnapshot['quest'];
  paused: boolean;
  onAction: () => void;
}) {
  const [mode, setMode] = useState<'preview' | 'closed' | 'open'>('preview');
  const expanded = mode !== 'closed';

  useEffect(() => {
    if (paused || mode !== 'preview') return;
    const timer = window.setTimeout(() => setMode('closed'), 5000);
    return () => window.clearTimeout(timer);
  }, [mode, paused]);

  return (
    <div className={`floating-quest-chip ${quest.completed ? 'completed' : ''}`}>
      <button
        type="button"
        className="quest-toggle"
        aria-expanded={expanded}
        aria-label={`${expanded ? '收起' : '展开'}任务${quest.completed ? '，有奖励可领' : ''}`}
        onClick={() => setMode(expanded ? 'closed' : 'open')}
      >
        <img src="/assets/icons/hud-trophy.png" alt="" />
        {quest.completed && <span className="red-dot" />}
      </button>
      {expanded && (
        <button type="button" className="quest-action" onClick={onAction}>
          <span className="fq-text">{quest.title}</span>
          <span className="fq-count">
            {quest.completed ? '领取' : `${quest.progress}/${quest.target}`}
          </span>
          <span className="fq-reward">
            <img src="/assets/icons/hud-gem.png" alt="钻石" />+{quest.gemReward}
          </span>
        </button>
      )}
    </div>
  );
}

export function App() {
  const engineRef = useRef<BattleEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new BattleEngine(loadSavedData());
  }

  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<StageRenderer | null>(null);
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
  const [shopTab, setShopTab] = useState<ShopTab | null>(null);
  const shopOpen = shopTab !== null;
  const [activeMinigame, setActiveMinigame] = useState<MinigameId | null>(null);
  const [achievementModalTab, setAchievementModalTab] = useState<AchievementModalTab | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [powerSave, setPowerSave] = useState(false);
  const [powerSaveStart, setPowerSaveStart] = useState<{ at: number; gold: BigNumber } | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveCodeInput, setSaveCodeInput] = useState('');
  const [battleNotice, setBattleNotice] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [gachaModal, setGachaModal] = useState<SummonBatchSummary | null>(null);
  const [panelRev, setPanelRev] = useState(0);

  const showToast = useCallback((msg?: string) => {
    if (!msg) return;
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2000);
  }, []);

  // 导入或清档触发刷新时，旧引擎不能覆盖刚写入的存档。
  const replacingSave = useRef(false);
  const persistNow = useCallback(() => {
    if (replacingSave.current) return;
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
    rendererRef.current = renderer;
    void renderer.init();

    return () => {
      rendererRef.current = null;
      renderer.destroy();
    };
  }, []);

  useEffect(() => {
    rendererRef.current?.setPowerSave(powerSave || shopOpen);
  }, [powerSave, shopOpen]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const uiTimer = window.setInterval(() => {
      if (document.hidden) return;
      setSnapshot(engine.getSnapshot());
    }, 125);

    const saveTimer = window.setInterval(persistNow, 5000);
    window.addEventListener('beforeunload', persistNow);
    // 使用与按钮相同的屏幕坐标，避免画布缩放后提示被按钮遮住。
    let noticeTimer: number;
    const announce = (message: string) => {
      window.clearTimeout(noticeTimer);
      setBattleNotice(message);
      noticeTimer = window.setTimeout(() => setBattleNotice(null), 1900);
    };
    const offNotices = [
      engine.events.on('bossWarning', ({ bossName }) => announce(`首领来袭 · ${bossName}`)),
      engine.events.on('stageCleared', ({ stageLabel, gemReward }) => announce(`通关 ${stageLabel} · 钻石 +${gemReward}`)),
      engine.events.on('bossFailed', ({ reason }) => announce(`${reason === 'TIMEOUT' ? '超时' : '战败'} · 自动刷怪中`)),
      engine.events.on('randomEncounter', ({ title }) => announce(title)),
    ];
    const offUnlock = engine.events.on('featureUnlocked', ({ features }) => {
      const names = features.map((f) => f.name).join('、');
      showToast(`新功能解锁：${names}！`);
    });
    const offAch = engine.events.on('achievementUnlocked', ({ items }) => {
      if (!isFeatureUnlocked('achievements', engine.maxStageReached)) return;
      const first = items[0];
      if (!first) return;
      const suffix = items.length > 1 ? ` 等 ${items.length} 项` : '';
      showToast(`达成成就：${first.name}${suffix}`);
    });

    return () => {
      window.clearInterval(uiTimer);
      window.clearInterval(saveTimer);
      window.removeEventListener('beforeunload', persistNow);
      offUnlock();
      offAch();
      offNotices.forEach(off => off());
      window.clearTimeout(noticeTimer);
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
      const parsed: unknown = JSON.parse(decoded);
      if (!isSupportedSave(parsed)) {
        showToast('存档码格式无效');
        return;
      }
      // 先验证各子系统能完整恢复，再替换当前进度。
      new BattleEngine(parsed);
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(parsed));
      replacingSave.current = true;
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
    } else {
      const quest = engine.getSnapshot().quest;
      if (quest.type === 'UPGRADE_ANY') {
        setActiveTab('stats');
        setStatTier('basic');
      } else if (quest.type === 'GACHA_PULL') {
        if (!isFeatureUnlocked('gacha', engine.maxStageReached)) {
          showToast(getFeatureRule('gacha').hint);
          return;
        }
        setShopTab('gacha');
      } else if (quest.type === 'ENHANCE_ANY') {
        setActiveTab('equip');
      }
      showToast(`${quest.title}（${quest.progress}/${quest.target}）`);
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
    replacingSave.current = true;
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

  const shopUnlocked = isFeatureUnlocked('shop', snapshot.maxStageReached);
  const achUnlocked = isFeatureUnlocked('achievements', snapshot.maxStageReached);
  const hasShopReward = shopUnlocked && engine.shop.hasClaimablePassOrMonthly(snapshot.maxStageReached);
  const achSummary = snapshot.achievementSummary;
  const hasAchReward = achUnlocked && achSummary.totalClaimable > 0;
  const isBossPhase = snapshot.phase === 'BOSS_FIGHT';
  const isDungeonPhase = snapshot.phase === 'DUNGEON_FIGHT' && snapshot.activeDungeon !== null;
  const progressPct = isDungeonPhase
    ? Math.max(0, Math.min(100, (snapshot.activeDungeon!.timer / snapshot.activeDungeon!.timeLimit) * 100))
    : isBossPhase
      ? Math.max(0, Math.min(100, (snapshot.bossTimer / snapshot.bossTimeLimit) * 100))
      : Math.max(0, Math.min(100, (snapshot.waveIndex / snapshot.wavesPerStage) * 100));

  return (
    <div className="app-viewport">
      <div className={shopOpen ? 'phone-shell shop-open' : 'phone-shell'}>
        {/* 沉浸式战斗主舞台（顶部资源、进度条、祝福圆标、引导任务全部以原生手游浮层叠加） */}
        <section className="stage-hero-area">
          <div ref={stageHostRef} className="stage-canvas-host" />

          {/* 浮层 1：顶部透明资源与系统按钮 */}
          <header className="floating-top-bar">
            <div className="currency-group">
              <div className="currency-pill gold">
                <img src="/assets/icons/hud-coin.png" alt="金币" />
                <span>{snapshot.gold.format()}</span>
              </div>
              <div className="currency-pill gem">
                <img src="/assets/icons/hud-gem.png" alt="钻石" />
                <span title={String(snapshot.gems)}>{snapshot.gems >= 100000 ? `${Math.floor(snapshot.gems / 1000)}K` : snapshot.gems}</span>
              </div>
            </div>

            <div className="hud-actions">
              <button
                type="button"
                className="hud-chip-btn shop-trigger"
                aria-label={shopUnlocked ? (hasShopReward ? '商城，有奖励可领' : '商城') : '商城，到达 1-5 解锁'}
                onClick={() => {
                  if (!shopUnlocked) {
                    showToast(getFeatureRule('shop').hint);
                    return;
                  }
                  setShopTab(hasShopReward && !engine.shop.canClaimMonthlyCardDaily() ? 'pass' : 'featured');
                }}
                title="冒险商城"
              >
                <img src="/assets/icons/hud-shop.png" alt="" />
                <span>商城</span>
                {!shopUnlocked && <Lock className="shop-lock" size={14} />}
                {hasShopReward && <span className="red-dot" />}
              </button>
              <button
                type="button"
                className="hud-chip-btn ach-trigger"
                aria-label={achUnlocked ? (hasAchReward ? '成就殿堂，有奖励可领' : '成就殿堂') : '成就殿堂，到达 1-5 解锁'}
                onClick={() => {
                  if (!achUnlocked) {
                    showToast(getFeatureRule('achievements').hint);
                    return;
                  }
                  setAchievementModalTab('chains');
                }}
                title="成就殿堂"
              >
                <img src="/assets/icons/hud-trophy.png" alt="" />
                <span>成就</span>
                {hasAchReward && <span className="red-dot" />}
              </button>
              <button
                type="button"
                className={`hud-chip-btn speed-trigger ${snapshot.speedMultiplier === 2 ? 'active' : ''}`}
                onClick={handleToggleSpeed}
                title="切换战斗倍速"
                aria-label="双倍战斗速度"
                aria-pressed={snapshot.speedMultiplier === 2}
              >
                <img src="/assets/icons/hud-speed.png" alt="" />
                {snapshot.speedMultiplier}x
              </button>

              <div className="settings-menu-wrap">
                <button
                  type="button"
                  className={`hud-chip-btn ${settingsOpen ? 'active' : ''}`}
                  onClick={() => setSettingsOpen((v) => !v)}
                  title="系统设置"
                  aria-expanded={settingsOpen}
                  aria-label="系统设置"
                >
                  <img src="/assets/icons/hud-settings.png" alt="" />
                  <span>设置</span>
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
                          const enabled = engine.toggleAutoRetryBoss();
                          refreshAndPersist(enabled ? '已开启卡关自动重试首领' : '已关闭卡关自动重试首领');
                        }}
                      >
                        <span className="settings-tag-dot">首</span>
                        <span>自动重试首领</span>
                        <em className={snapshot.autoRetryBoss ? 'on' : ''}>{snapshot.autoRetryBoss ? '开' : '关'}</em>
                      </button>
                      <button
                        type="button"
                        className="settings-item"
                        onClick={() => {
                          setSettingsOpen(false);
                          setPowerSave((prev) => {
                            const next = !prev;
                            setPowerSaveStart(next ? { at: Date.now(), gold: engine.gold } : null);
                            return next;
                          });
                        }}
                      >
                        <span className="settings-tag-dot">省</span>
                        <span>省电挂机模式</span>
                        <em className={powerSave ? 'on' : ''}>{powerSave ? '开' : '关'}</em>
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

          {/* 浮层 2：关卡进度、首领挑战与副本进度 */}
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
                  <div className="capsule-boss-actions">
                    <button type="button" className="capsule-cta boss" onClick={handleChallengeBoss}>
                      挑战 BOSS
                    </button>
                    <button
                      type="button"
                      className={`capsule-cta auto-retry ${snapshot.autoRetryBoss ? 'active' : ''}`}
                      onClick={() => {
                        const enabled = engine.toggleAutoRetryBoss();
                        refreshAndPersist(enabled ? '升级或每60秒将自动重试首领' : '已关闭自动重试首领');
                      }}
                      title="升级属性或每 60 秒自动重试挑战首领"
                    >
                      自动
                    </button>
                  </div>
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

          {/* 浮层 2.5：右上实时总战力（CP）与荣誉称号徽章 */}
          <div className="floating-cp-stack">
            {achSummary.equippedTitle && (
              <button
                type="button"
                className="floating-title-pill"
                style={{ borderColor: achSummary.equippedTitle.color, color: achSummary.equippedTitle.color }}
                onClick={() => setAchievementModalTab('titles')}
                title="点击切换荣誉称号"
              >
                【{achSummary.equippedTitle.name}】
              </button>
            )}
            <button
              type="button"
              className="floating-cp-badge clickable"
              title="点击查看伤害统计与六大乘区诊断"
              aria-label="综合战斗力，点击查看伤害诊断"
              onClick={() => setAnalyticsOpen(true)}
            >
              <span className="cp-label">战力</span>
              <span className="cp-val">{combatPower.format()}</span>
              <span className="cp-hint">诊断</span>
            </button>
          </div>

          <div className="stage-bottom-row">
            <QuestChip
              key={snapshot.quest.index}
              quest={snapshot.quest}
              paused={!!snapshot.pendingOfflineReward || powerSave || shopOpen}
              onAction={handleClaimQuest}
            />
            <div className="floating-blessings">
              {BLESSING_CATALOG.map((b) => {
                const st = engine.meta.blessings[b.id];
                const permanent = engine.shop.privileges.permanentBlessings;
                const active = permanent || st.remainingSec > 0;
                const mins = Math.ceil(st.remainingSec / 60);
                const pct = Math.round((b.baseBonus + (st.level - 1) * b.perLevelBonus) * 100);
                const label = { atk: '攻击', gold: '金币', aspd: '攻速' }[b.id];
                const status = permanent ? '永久' : active ? `${mins}分` : label;
                return (
                  <button
                    key={b.id}
                    type="button"
                    className={`bless-orb ${active ? 'active' : ''}`}
                    aria-label={`${b.name}，${label}增加${pct}%，${active ? status : '点击激活'}`}
                    title={`${b.name} Lv.${st.level} · ${label} +${pct}%`}
                    onClick={() => {
                      engine.activateBlessing(b.id);
                      const level = engine.meta.blessings[b.id].level;
                      const bonus = Math.round((b.baseBonus + (level - 1) * b.perLevelBonus) * 100);
                      refreshAndPersist(`${b.name} Lv.${level} · ${label} +${bonus}%`);
                    }}
                  >
                    <img src={`/assets/icons/hud-${b.id}.png`} alt="" draggable={false} />
                    <span>{status}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {battleNotice ? (
            <div role="status" className={`battle-notice ${isBossPhase ? 'boss' : ''}`}>{battleNotice}</div>
          ) : snapshot.rageActive && <div className="rage-badge">狂暴强化中</div>}
          {!shopOpen && toastMsg && <div role="status" className="stage-toast">{toastMsg}</div>}
          {powerSave && (
            <button
              type="button"
              className="power-save-overlay"
              onClick={() => {
                setPowerSave(false);
                setPowerSaveStart(null);
              }}
            >
              <div className="power-save-card">
                <span className="power-save-title">省电挂机中 · 后台战斗持续运行</span>
                <div className="power-save-stats">
                  <span>关卡 {snapshot.stageLabel}</span>
                  <span>
                    已挂机 {powerSaveStart ? Math.max(0, Math.floor((Date.now() - powerSaveStart.at) / 60000)) : 0} 分
                  </span>
                  <span>
                    收益 +{powerSaveStart ? snapshot.gold.sub(powerSaveStart.gold).max(BigNumber.ZERO).format() : '0'} 金
                  </span>
                </div>
                <span className="power-save-exit">轻触屏幕恢复画面</span>
              </div>
            </button>
          )}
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
                        aria-label={`升级${def.name}`}
                        onClick={(e) => { if (e.detail === 0) triggerUpgrade(def.key); }}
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
              onOpenMinigame={setActiveMinigame}
              syncKey={`${panelRev}-${snapshot.gems}-${snapshot.crystals}-${snapshot.forks}`}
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
            className="tab-item"
            onClick={() => {
              if (!isFeatureUnlocked('gacha', snapshot.maxStageReached)) {
                showToast(getFeatureRule('gacha').hint);
                return;
              }
              setShopTab('gacha');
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

        {shopTab && (
          <ShopModal
            engine={engine}
            maxStageReached={snapshot.maxStageReached}
            gems={snapshot.gems}
            tab={shopTab}
            onTabChange={(next) => next === 'gacha' || shopUnlocked
              ? setShopTab(next)
              : showToast(`到达 ${getFeatureRule('shop').requiredLabel} 解锁特惠、战令和充值`)}
            onMutate={refreshAndPersist}
            onClose={() => setShopTab(null)}
          >
            <MemoGachaShopPanel
              engine={engine}
              gems={snapshot.gems}
              onPull={handlePullGacha}
              onDailyFreePull={handleDailyFreePull}
              onMutate={refreshAndPersist}
              syncKey={`${panelRev}-${snapshot.gems}`}
            />
          </ShopModal>
        )}
        {shopOpen && toastMsg && <div role="status" className="stage-toast shop-toast">{toastMsg}</div>}

        {/* 抽卡结果弹窗 */}
        {gachaModal && (
          <GachaResultModal
            engine={engine}
            results={gachaModal.items}
            pool={gachaModal.pool}
            gems={snapshot.gems}
            stageLabel={snapshot.stageLabel}
            animationTier={gachaModal.animationTier}
            repeatCost={engine.summon.calculatePullCost(gachaModal.pool, 11).gemCost}
            repeat35Cost={engine.summon.calculatePullCost(gachaModal.pool, 35).gemCost}
            fastMode={engine.summon.fastMode}
            onPullAgain={handlePullGacha}
            onEnhancePool={handleEnhanceFromGacha}
            onOpenShop={() => shopUnlocked ? setShopTab('gems') : showToast(getFeatureRule('shop').hint)}
            onMutate={refreshAndPersist}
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

        {/* 长期成就与荣誉段位弹窗 */}
        {achievementModalTab && (
          <AchievementModal
            engine={engine}
            initialTab={achievementModalTab}
            onChanged={refreshAndPersist}
            onClose={() => setAchievementModalTab(null)}
          />
        )}

        {/* 战力诊断与实时伤害统计弹窗 */}
        {analyticsOpen && (
          <BattleAnalyticsModal
            engine={engine}
            onClose={() => setAnalyticsOpen(false)}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {/* 独立小游戏全屏页面 */}
        {activeMinigame && (
          <MinigameOverlay
            id={activeMinigame}
            engine={engine}
            onMutate={refreshAndPersist}
            onClose={() => setActiveMinigame(null)}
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
