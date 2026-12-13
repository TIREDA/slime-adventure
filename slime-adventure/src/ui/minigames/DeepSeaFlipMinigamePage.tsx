import { useState } from 'react';
import { BattleEngine } from '../../core/BattleEngine';
import { DeepSeaTile } from '../../core/EventScheduler';
import { Chest, Coins, Gem, Gift, KeyRound, Zap } from '../GameIcons';
import { DeepSeaShellIcon } from './MinigameArt';
import { MinigamePageShell } from './MinigamePageShell';
import { EventShopDrawer } from './EventShopDrawer';

function DeepSeaRewardIcon({ kind }: { kind: DeepSeaTile['kind'] }) {
  if (kind === 'gems') return <Gem size={22} />;
  if (kind === 'reforge') return <Zap size={22} />;
  if (kind === 'chest') return <Chest size={22} />;
  if (kind === 'key') return <KeyRound size={22} />;
  return <Coins size={22} />;
}

interface DeepSeaFlipMinigamePageProps {
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function DeepSeaFlipMinigamePage({ engine, onMutate, onClose }: DeepSeaFlipMinigamePageProps) {
  const es = engine.eventScheduler;
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shopOpen, setShopOpen] = useState(false);

  const revealedCount = es.flipBoard.filter((t) => t.revealed).length;

  return (
    <MinigamePageShell
      title="深海翻牌寻宝"
      badge={`第 ${es.flipRound} 轮`}
      themeClass="theme-deepsea"
      onClose={onClose}
      feedbackBanner={feedback}
      resources={[
        { key: 'ap', icon: <Zap size={14} />, label: '行动点', value: es.diceCount },
        { key: 'tokens', icon: <Coins size={14} />, label: '活动币', value: es.eventTokens },
        { key: 'gems', icon: <Gem size={14} />, label: '钻石', value: engine.gems },
      ]}
      headerRight={
        <button type="button" className="mini-action-btn primary" onClick={() => setShopOpen(true)}>
          <Gift size={12} /> 兑换商店
        </button>
      }
      footer={
        <div className="minigame-hint-text">
          已翻开 {revealedCount}/12 格 · 翻出「深海密钥」或全清可获 +25 币并进入下一轮
        </div>
      }
    >
      <div className="deepsea-board-large">
        {es.flipBoard.map((tile) => (
          <button
            key={`${es.flipRound}-${tile.index}`}
            type="button"
            className={`deepsea-card-large ${tile.revealed ? 'revealed' : ''} kind-${tile.kind}`}
            disabled={tile.revealed || es.diceCount <= 0}
            onClick={() => {
              const res = engine.flipDeepSeaTile(tile.index);
              setFeedback(res.msg);
              onMutate(res.msg);
            }}
          >
            {tile.revealed ? (
              <>
                <DeepSeaRewardIcon kind={tile.kind} />
                <span className="deepsea-card-label">{tile.label}</span>
                <span className="deepsea-card-amt">+{tile.amount}</span>
              </>
            ) : (
              <>
                <DeepSeaShellIcon size={34} />
                <span className="deepsea-card-hidden">点击翻开</span>
              </>
            )}
          </button>
        ))}
      </div>

      {shopOpen && (
        <EventShopDrawer engine={engine} onMutate={onMutate} onClose={() => setShopOpen(false)} />
      )}
    </MinigamePageShell>
  );
}
