import { useState } from 'react';
import { BattleEngine } from '../../core/BattleEngine';
import { Coins, Fork, Gem, Gift, Zap } from '../GameIcons';
import { GoldenGoblinArt } from './MinigameArt';
import { MinigamePageShell } from './MinigamePageShell';
import { EventShopDrawer } from './EventShopDrawer';

interface GoblinFestivalPageProps {
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function GoblinFestivalPage({ engine, onMutate, onClose }: GoblinFestivalPageProps) {
  const es = engine.eventScheduler;
  const [feedback, setFeedback] = useState<string | null>(null);
  const [critFlash, setCritFlash] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const handleRaid = () => {
    const res = engine.raidGoblinFestival();
    if (res.ok && res.msg.includes('暴击')) {
      setCritFlash(true);
      window.setTimeout(() => setCritFlash(false), 400);
    }
    setFeedback(res.msg);
    onMutate(res.msg);
  };

  return (
    <MinigamePageShell
      title="愤怒哥布林节"
      badge={`讨伐 ${es.goblinKills} 次`}
      themeClass="theme-goblin"
      onClose={onClose}
      feedbackBanner={feedback}
      resources={[
        { key: 'ap', icon: <Zap size={14} />, label: '行动点', value: es.diceCount },
        { key: 'tokens', icon: <Coins size={14} />, label: '活动币', value: es.eventTokens },
        { key: 'forks', icon: <Fork size={14} />, label: '叉子', value: engine.meta.forks },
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
          onClick={handleRaid}
        >
          <Zap size={15} /> 讨伐黄金哥布林 ({es.diceCount})
        </button>
      }
    >
      <div className="dragon-stage-center">
        <div className={`dragon-egg-pedestal ${critFlash ? 'flash' : ''}`}>
          <GoldenGoblinArt critFlash={critFlash} />
        </div>

        <div className="dragon-meter-card">
          <div className="dungeon-head">
            <span className="dungeon-name">暴击连击蓄力</span>
            <span className="gacha-lv-badge">{es.goblinCombo} / 5</span>
          </div>
          <div className="dragon-progress-track" style={{ height: 14 }}>
            <div className="dragon-progress-fill" style={{ width: `${(es.goblinCombo / 5) * 100}%` }} />
          </div>
          <div className="dungeon-sub" style={{ marginTop: 4 }}>
            每 5 连击必爆双倍掉落（或 25% 概率暴击），稳定产出活动币、<Gem size={12} />钻石与遗物叉子！
          </div>
        </div>
      </div>

      {shopOpen && (
        <EventShopDrawer engine={engine} onMutate={onMutate} onClose={() => setShopOpen(false)} />
      )}
    </MinigamePageShell>
  );
}
