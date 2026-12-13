import { useState } from 'react';
import { BattleEngine } from '../../core/BattleEngine';
import { Coins, Gem, Gift, Sparkles, Zap } from '../GameIcons';
import { DragonEggArt } from './MinigameArt';
import { MinigamePageShell } from './MinigamePageShell';
import { EventShopDrawer } from './EventShopDrawer';

interface DragonEggMinigamePageProps {
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function DragonEggMinigamePage({ engine, onMutate, onClose }: DragonEggMinigamePageProps) {
  const es = engine.eventScheduler;
  const [feedback, setFeedback] = useState<string | null>(null);
  const [resonanceFlash, setResonanceFlash] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const handleNurture = () => {
    const res = engine.nurtureDragonEgg();
    if (res.ok && res.msg.includes('共鸣')) {
      setResonanceFlash(true);
      window.setTimeout(() => setResonanceFlash(false), 450);
    }
    setFeedback(res.msg);
    onMutate(res.msg);
  };

  return (
    <MinigamePageShell
      title="龙族庆典"
      badge={`已孵化 ${es.dragonHatchedCount} 枚`}
      themeClass="theme-dragon"
      onClose={onClose}
      feedbackBanner={feedback}
      resources={[
        { key: 'ap', icon: <Zap size={14} />, label: '行动点', value: es.diceCount },
        { key: 'tokens', icon: <Coins size={14} />, label: '活动币', value: es.eventTokens },
        { key: 'shards', icon: <Sparkles size={14} />, label: '神话碎片', value: `${es.mythicShards}/10` },
      ]}
      headerRight={
        <button type="button" className="mini-action-btn primary" onClick={() => setShopOpen(true)}>
          <Gift size={12} /> 兑换商店
        </button>
      }
      footer={
        <button
          type="button"
          className="mini-action-btn primary glow full-w"
          style={{ padding: '11px 16px', fontSize: 14 }}
          disabled={es.diceCount <= 0}
          onClick={handleNurture}
        >
          <Sparkles size={15} /> 龙息注能 ({es.diceCount})
        </button>
      }
    >
      <div className="dragon-stage-center">
        <div className={`dragon-egg-pedestal ${resonanceFlash ? 'flash' : ''}`}>
          <DragonEggArt progress={es.dragonEggProgress} resonanceFlash={resonanceFlash} />
        </div>

        <div className="dragon-meter-card">
          <div className="dungeon-head">
            <span className="dungeon-name">龙蛋孵化进度</span>
            <span className="gacha-lv-badge">{es.dragonEggProgress}% / 100%</span>
          </div>
          <div className="dragon-progress-track" style={{ height: 14 }}>
            <div className="dragon-progress-fill" style={{ width: `${es.dragonEggProgress}%` }} />
          </div>
          <div className="dungeon-sub" style={{ marginTop: 4 }}>
            每次注能 +25%（25% 概率触发龙魂共鸣 +50%）；满 100% 破壳必得 <Gem size={12} />140、活动币 +65 与神话碎片 +1！
          </div>
        </div>
      </div>

      {shopOpen && (
        <EventShopDrawer engine={engine} onMutate={onMutate} onClose={() => setShopOpen(false)} />
      )}
    </MinigamePageShell>
  );
}
