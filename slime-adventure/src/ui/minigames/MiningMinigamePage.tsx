import { useState } from 'react';
import { BattleEngine } from '../../core/BattleEngine';
import { MineCellKind, RESEARCH_CATALOG } from '../../core/EndgameSystem';
import {
  Bomb,
  Chest,
  Crystal,
  Dices,
  Drill,
  Flask,
  Fork,
  Gem,
  Ore,
  Pickaxe,
  RefreshCw,
  Rock,
} from '../GameIcons';
import { MinigamePageShell } from './MinigamePageShell';

const MINE_ART: Record<MineCellKind, [typeof Ore | null, string]> = {
  dirt: [null, '泥土'],
  rock: [Rock, '岩石'],
  ore: [Ore, '蓝矿石'],
  crystal: [Crystal, '水晶'],
  fork: [Fork, '叉子'],
  trait: [Dices, '特性点'],
  gem: [Gem, '钻石'],
  chest: [Chest, '宝箱'],
};

interface MiningMinigamePageProps {
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function MiningMinigamePage({ engine, onMutate, onClose }: MiningMinigamePageProps) {
  const [tool, setTool] = useState<'pickaxe' | 'bomb' | 'drill'>('pickaxe');
  const [hoverCell, setHoverCell] = useState<{ row: number; col: number } | null>(null);
  const [showResearch, setShowResearch] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const eg = engine.endgame;
  const es = engine.eventScheduler;
  const weeklyEv = es.getActiveWeeklyEvent();
  const isMineWeek = weeklyEv.type === 'mine_gold_rush';

  const isInPreview = (row: number, col: number): boolean => {
    if (!hoverCell) return false;
    if (tool === 'pickaxe') return hoverCell.row === row && hoverCell.col === col;
    if (tool === 'bomb') return Math.abs(hoverCell.row - row) <= 1 && Math.abs(hoverCell.col - col) <= 1;
    return hoverCell.col === col;
  };

  return (
    <MinigamePageShell
      title="地下秘境挖矿"
      badge={`第 ${eg.mineDepth} 层`}
      themeClass="theme-mine"
      onClose={onClose}
      feedbackBanner={feedback}
      resources={[
        { key: 'ore', icon: <Ore size={14} />, label: '蓝矿石', value: eg.ore },
        { key: 'forks', icon: <Fork size={14} />, label: '叉子', value: engine.meta.forks },
        { key: 'gems', icon: <Gem size={14} />, label: '钻石', value: engine.gems },
      ]}
      headerRight={
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="mini-action-btn secondary"
            onClick={() => setShowResearch(true)}
          >
            <Flask size={12} /> 科研树
          </button>
          <button
            type="button"
            className="mini-action-btn secondary"
            onClick={() => {
              eg.refillMineTools();
              const msg = '已免费补满挖矿工具！';
              setFeedback(msg);
              onMutate(msg);
            }}
            title="免费补满工具"
          >
            <RefreshCw size={12} />
          </button>
        </div>
      }
      footer={
        <div className="mine-tools">
          <button
            type="button"
            className={`mine-tool-btn ${tool === 'pickaxe' ? 'active' : ''}`}
            onClick={() => setTool('pickaxe')}
          >
            <Pickaxe size={15} /> 镐子 ({eg.pickaxes})
          </button>
          <button
            type="button"
            className={`mine-tool-btn ${tool === 'bomb' ? 'active' : ''}`}
            onClick={() => setTool('bomb')}
          >
            <Bomb size={15} /> 炸弹 3×3 ({eg.bombs})
          </button>
          <button
            type="button"
            className={`mine-tool-btn ${tool === 'drill' ? 'active' : ''}`}
            onClick={() => setTool('drill')}
          >
            <Drill size={15} /> 纵列钻 ({eg.drills})
          </button>
        </div>
      }
    >
      {isMineWeek && (
        <div className="minigame-sub-banner">
          <span>周活动 · 秘境大掘金：积分 {es.weeklyScore}</span>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {weeklyEv.milestones.map((ms, idx) => {
              const claimed = es.weeklyClaimed.includes(idx);
              const ready = !claimed && es.weeklyScore >= ms.target;
              if (!ready) return null;
              return (
                <button
                  key={ms.target}
                  type="button"
                  className="mini-action-btn primary"
                  onClick={() => {
                    const res = engine.claimWeeklyMilestone(idx);
                    setFeedback(res.msg);
                    onMutate(res.msg);
                  }}
                >
                  领 {ms.target} 档
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mine-grid mine-grid-large" onMouseLeave={() => setHoverCell(null)}>
        {eg.mineCells.map((cell) => {
          const [CellIcon, name] = MINE_ART[cell.kind];
          const diggable = tool !== 'pickaxe' || eg.isCellDiggable(cell);
          const preview = !cell.dug && isInPreview(cell.row, cell.col);
          return (
            <button
              key={`${cell.row}-${cell.col}`}
              type="button"
              className={`mine-cell ${cell.dug ? 'dug' : ''} ${!cell.dug && diggable ? 'diggable' : ''} ${preview ? 'preview-hit' : ''} kind-${cell.kind}`}
              aria-label={cell.dug ? '已挖掘' : diggable ? name : '未探明'}
              disabled={cell.dug}
              onMouseEnter={() => setHoverCell({ row: cell.row, col: cell.col })}
              onClick={() => {
                const res = engine.digMineCell(cell.row, cell.col, tool);
                setFeedback(res.msg);
                onMutate(res.msg);
              }}
            >
              {!cell.dug && diggable && CellIcon && <CellIcon size={24} />}
            </button>
          );
        })}
      </div>

      {showResearch && (
        <div className="modal-backdrop" onClick={() => setShowResearch(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>蓝矿石科研树</h3>
              <span className="gacha-lv-badge">
                <Ore size={12} /> {eg.ore}
              </span>
            </div>
            <div className="panel-scroll" style={{ maxHeight: 360 }}>
              <div className="research-list">
                {RESEARCH_CATALOG.map((def) => {
                  const lv = eg.researchLevels[def.id] || 0;
                  const cost = eg.getResearchCost(def);
                  const maxed = lv >= def.maxLevel;
                  return (
                    <div key={def.id} className="research-card">
                      <img className="research-icon" src={`/assets/icons/${def.id}.png`} alt="" />
                      <div className="research-info">
                        <div className="research-head">
                          <span className="research-name">{def.name}</span>
                          <span className="stat-lv">
                            Lv.{lv}/{def.maxLevel}
                          </span>
                        </div>
                        <div className="research-desc">{def.desc}</div>
                      </div>
                      <button
                        type="button"
                        className="mini-action-btn primary"
                        disabled={maxed || eg.ore < cost}
                        onClick={() => {
                          const res = engine.upgradeResearch(def.id);
                          setFeedback(res.msg);
                          onMutate(res.msg);
                        }}
                      >
                        {maxed ? '已满级' : <>研究 <Ore size={11} />{cost}</>}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
            <button type="button" className="mini-action-btn secondary full-w" onClick={() => setShowResearch(false)}>
              返回矿洞
            </button>
          </div>
        </div>
      )}
    </MinigamePageShell>
  );
}
