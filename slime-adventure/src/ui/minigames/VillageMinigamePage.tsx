import { useState } from 'react';
import { BattleEngine } from '../../core/BattleEngine';
import { VILLAGE_BUILDINGS } from '../../core/EndgameSystem';
import { Fork, Gem, Ore, Sparkles } from '../GameIcons';
import { MinigamePageShell } from './MinigamePageShell';

interface VillageMinigamePageProps {
  engine: BattleEngine;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

export function VillageMinigamePage({ engine, onMutate, onClose }: VillageMinigamePageProps) {
  const eg = engine.endgame;
  const pending = eg.getVillagePending();
  const [feedback, setFeedback] = useState<string | null>(null);

  return (
    <MinigamePageShell
      title="史莱姆战利品村落"
      badge={`挂机 ${pending.minutes} 分钟`}
      themeClass="theme-village"
      onClose={onClose}
      feedbackBanner={feedback}
      resources={[
        { key: 'ore', icon: <Ore size={14} />, label: '蓝矿石', value: eg.ore },
        { key: 'forks', icon: <Fork size={14} />, label: '叉子', value: engine.meta.forks },
        { key: 'gems', icon: <Gem size={14} />, label: '钻石', value: engine.gems },
      ]}
      footer={
        <button
          type="button"
          className="mini-action-btn primary glow full-w"
          style={{ padding: '11px 16px', fontSize: 14 }}
          onClick={() => {
            const msg = engine.collectVillage();
            setFeedback(msg);
            onMutate(msg);
          }}
        >
          <Sparkles size={15} /> 一键收取全部村落收益
        </button>
      }
    >
      <div className="village-grid-cards">
        {VILLAGE_BUILDINGS.map((b) => {
          const lv = eg.villageLevels[b.id] || 1;
          const cost = Math.floor(b.upgradeOreCost * Math.pow(1.4, lv - 1));
          return (
            <div key={b.id} className="research-card">
              <img className="research-icon" src={`/assets/icons/${b.id}.png`} alt="" />
              <div className="research-info">
                <div className="research-head">
                  <span className="research-name">{b.name}</span>
                  <span className="stat-lv">Lv.{lv}</span>
                </div>
                <div className="research-desc">{b.outputLabel}</div>
              </div>
              <button
                type="button"
                className="mini-action-btn secondary"
                disabled={eg.ore < cost}
                onClick={() => {
                  const res = engine.upgradeVillageBuilding(b.id);
                  setFeedback(res.msg);
                  onMutate(res.msg);
                }}
              >
                扩建 <Ore size={11} />{cost}
              </button>
            </div>
          );
        })}
      </div>
    </MinigamePageShell>
  );
}
