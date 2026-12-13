import { BattleEngine } from '../core/BattleEngine';
import { LOADOUT_DEFAULT_NAMES } from '../core/LoadoutSystem';

interface LoadoutBarProps {
  engine: BattleEngine;
  onMutate: (toast?: string) => void;
}

export function LoadoutBar({ engine, onMutate }: LoadoutBarProps) {
  const maxStage = engine.maxStageReached;
  const activeIdx = engine.loadouts.activeIndex;
  const anyUnlocked = engine.loadouts.isSlotUnlocked(0, maxStage);

  if (!anyUnlocked) {
    return (
      <div className="loadout-bar locked">
        <span className="loadout-bar-label">一键配装</span>
        <span className="loadout-bar-hint">通关 1-10 解锁全局 BD 方案切换</span>
      </div>
    );
  }

  return (
    <div className="loadout-bar">
      <div className="loadout-slots" role="group" aria-label="全局配装方案">
        {([0, 1, 2] as const).map((idx) => {
          const unlocked = engine.loadouts.isSlotUnlocked(idx, maxStage);
          const preset = engine.loadouts.slots[idx];
          const label = preset?.name ?? LOADOUT_DEFAULT_NAMES[idx];
          const isActive = activeIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              className={`loadout-pill ${isActive ? 'active' : ''} ${!unlocked ? 'locked' : ''} ${preset ? 'saved' : ''}`}
              title={unlocked ? (preset ? `切换至「${label}」` : `方案 ${idx + 1} 尚未保存`) : engine.loadouts.getUnlockHint(idx)}
              onClick={() => {
                if (!unlocked) {
                  onMutate(engine.loadouts.getUnlockHint(idx));
                  return;
                }
                if (!preset) {
                  const res = engine.saveBuildLoadout(idx);
                  onMutate(res.msg);
                  return;
                }
                const res = engine.applyBuildLoadout(idx);
                onMutate(res.msg);
              }}
            >
              <span>{label}</span>
              {!unlocked && <em className="loadout-tag">2-10</em>}
              {unlocked && !preset && <em className="loadout-tag">空</em>}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="loadout-save-btn"
        onClick={() => {
          const res = engine.saveBuildLoadout(activeIdx);
          onMutate(res.msg);
        }}
      >
        保存当前
      </button>
    </div>
  );
}
