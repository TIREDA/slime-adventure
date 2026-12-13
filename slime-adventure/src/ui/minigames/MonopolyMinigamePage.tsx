import { useEffect, useRef, useState } from 'react';
import { BattleEngine } from '../../core/BattleEngine';
import { MONOPOLY_BOARD, MonopolyTileKind } from '../../core/EventScheduler';
import { Chest, Coins, Dices, Fork, Gem, Gift, Sparkles, Zap } from '../GameIcons';
import { DiceFaceIcon, MonopolyPawnIcon } from './MinigameArt';
import { MinigamePageShell } from './MinigamePageShell';
import { EventShopDrawer } from './EventShopDrawer';

function getBoardGridCoord(index: number): { gridRow: number; gridColumn: number } {
  if (index <= 5) return { gridRow: 1, gridColumn: index + 1 };
  if (index <= 9) return { gridRow: index - 4, gridColumn: 6 };
  if (index <= 15) return { gridRow: 6, gridColumn: 16 - index };
  return { gridRow: 21 - index, gridColumn: 1 };
}

function TileIcon({ kind }: { kind: MonopolyTileKind }) {
  if (kind === 'start') return <Sparkles size={14} />;
  if (kind === 'gems') return <Gem size={14} />;
  if (kind === 'reforge') return <Zap size={14} />;
  if (kind === 'trait') return <Dices size={14} />;
  if (kind === 'forks') return <Fork size={14} />;
  if (kind === 'multiplier') return <Sparkles size={14} color="#ff72b6" />;
  if (kind === 'chest') return <Chest size={14} />;
  return <Coins size={14} />;
}

interface MonopolyMinigamePageProps {
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function MonopolyMinigamePage({ engine, onMutate, onClose }: MonopolyMinigamePageProps) {
  const es = engine.eventScheduler;
  const [visualPos, setVisualPos] = useState(es.monopolyPos);
  const [lastRoll, setLastRoll] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const handleRoll = () => {
    if (rolling || es.diceCount <= 0) return;
    const prevPos = es.monopolyPos;
    const res = engine.rollMonopolyDice();
    if (!res.ok) {
      setFeedback(res.msg);
      onMutate(res.msg);
      return;
    }

    const match = res.msg.match(/掷出 (\d) 点/);
    const steps = match ? Number(match[1]) : 1;
    setLastRoll(steps);
    setRolling(true);

    let stepIdx = 0;
    timerRef.current = window.setInterval(() => {
      stepIdx += 1;
      setVisualPos((prevPos + stepIdx) % MONOPOLY_BOARD.length);
      if (stepIdx >= steps) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRolling(false);
        setFeedback(res.msg);
        onMutate(res.msg);
      }
    }, 115);
  };

  const currentTile = MONOPOLY_BOARD[visualPos];

  return (
    <MinigamePageShell
      title="星界大富翁"
      badge={`第 ${es.monopolyLap + 1} 圈`}
      themeClass="theme-monopoly"
      onClose={onClose}
      feedbackBanner={feedback}
      resources={[
        { key: 'dice', icon: <Zap size={14} />, label: '骰子', value: es.diceCount },
        { key: 'tokens', icon: <Coins size={14} />, label: '活动币', value: es.eventTokens },
        { key: 'gems', icon: <Gem size={14} />, label: '钻石', value: engine.gems },
      ]}
      headerRight={
        <button type="button" className="mini-action-btn primary" onClick={() => setShopOpen(true)}>
          <Gift size={12} /> 兑换商店
        </button>
      }
    >
      <div className="monopoly-board">
        {MONOPOLY_BOARD.map((tile) => {
          const posStyle = getBoardGridCoord(tile.index);
          const isHere = visualPos === tile.index;
          return (
            <div
              key={tile.index}
              style={posStyle}
              className={`monopoly-tile kind-${tile.kind} ${isHere ? 'active' : ''}`}
              title={tile.label}
            >
              <TileIcon kind={tile.kind} />
              <span className="monopoly-tile-amt">
                {tile.kind === 'multiplier' ? '×2' : `+${tile.amount}`}
              </span>
              {isHere && (
                <div className="monopoly-pawn-badge">
                  <MonopolyPawnIcon size={24} />
                </div>
              )}
            </div>
          );
        })}

        <div className="monopoly-center">
          <div className="monopoly-center-status">
            <span className="monopoly-pos-tag">#{currentTile.index} {currentTile.label}</span>
            {es.monopolyNextMult > 1 && (
              <span className="monopoly-mult-pill">下步奖励 ×{es.monopolyNextMult}</span>
            )}
          </div>

          <div className={`monopoly-dice-box ${rolling ? 'rolling' : ''}`}>
            <DiceFaceIcon value={lastRoll} size={46} />
          </div>

          <button
            type="button"
            className="mini-action-btn primary glow"
            style={{ padding: '9px 22px', fontSize: 13 }}
            disabled={rolling || es.diceCount <= 0}
            onClick={handleRoll}
          >
            {rolling ? '前进中...' : `掷骰子 (${es.diceCount})`}
          </button>
        </div>
      </div>

      {shopOpen && (
        <EventShopDrawer engine={engine} onMutate={onMutate} onClose={() => setShopOpen(false)} />
      )}
    </MinigamePageShell>
  );
}
