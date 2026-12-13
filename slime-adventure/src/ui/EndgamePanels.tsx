import { useState } from 'react';
import { Bomb, Chest, Crystal, Dices, Drill, Flask, Fork, Gem, Lock, Ore, Pickaxe, RefreshCw, Rock, Sparkles, Unlock } from './GameIcons';
import { BattleEngine } from '../core/BattleEngine';
import {
  MineCellKind,
  RELIC_CATALOG,
  RELIC_SLOTS,
  RESEARCH_CATALOG,
  TRAIT_COLOR_META,
  TRAIT_GRADE_META,
  TRAIT_STAT_LABELS,
  TraitColor,
  VILLAGE_BUILDINGS,
  getRelicEvolutionMeta,
} from '../core/EndgameSystem';

interface EndgamePanelProps {
  engine: BattleEngine;
  onMutate: (toast?: string) => void;
}

export function RelicPanel({ engine, onMutate }: EndgamePanelProps) {
  const eg = engine.endgame;

  return (
    <div className="panel-scroll">
      {RELIC_SLOTS.map((slot) => {
        const list = RELIC_CATALOG.filter((r) => r.slot === slot.id);
        return (
          <div key={slot.id} className="relic-slot-group">
            <div className="relic-slot-title">【{slot.name}槽位】流派遗物（三选一装备，全件均享持有加成）</div>
            <div className="relic-pair">
              {list.map((def) => {
                const lv = eg.relicLevels[def.id] || 0;
                const unlocked = lv > 0;
                const equipped = eg.equippedRelics[def.slot] === def.id;
                const cost = eg.getRelicUpgradeCost(def);
                const effPct = Math.round(def.baseEffectVal * (1 + Math.max(0, lv - 1) * 0.2) * 100);
                const evo = getRelicEvolutionMeta(def, Math.max(1, lv));

                return (
                  <div
                    key={def.id}
                    className={`relic-card ${unlocked ? '' : 'locked'} ${equipped ? 'equipped' : ''}`}
                    style={unlocked ? { borderColor: equipped ? 'var(--jelly-green)' : evo.color } : undefined}
                    onClick={() => {
                      if (unlocked && engine.equipRelic(def.id)) {
                        onMutate(`已装备流派遗物【${def.name}】！`);
                      }
                    }}
                  >
                    {equipped && <span className="equip-tag">生效中</span>}
                    <div className="relic-top">
                      <img className="relic-icon" src={`/assets/icons/${def.id}.png`} alt="" />
                      <div>
                        <div className="relic-name">{def.name}</div>
                        <div className="relic-lv" style={{ color: evo.color }}>
                          {evo.label} · {unlocked ? `Lv.${lv}` : '未解锁'}
                        </div>
                      </div>
                    </div>
                    <div className="relic-desc">
                      {def.desc} <strong>+{effPct}%</strong>
                    </div>
                    <button
                      type="button"
                      className="mini-action-btn primary full-w"
                      disabled={engine.meta.forks < cost}
                      onClick={(e) => {
                        e.stopPropagation();
                        const res = engine.unlockOrUpgradeRelic(def.id);
                        onMutate(res.msg);
                      }}
                    >
                      {unlocked ? '升级' : '解锁'} <Fork />{cost}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TraitsPanel({ engine, onMutate }: EndgamePanelProps) {
  const eg = engine.endgame;
  const rerollCost = eg.getTraitRerollCost();
  const syn = eg.getTraitSynergyCounts();

  const preset2Open = eg.isTraitPreset2Unlocked(engine.maxStageReached);

  return (
    <div className="panel-scroll">
      <div className="synergy-row">
        {[0, 1].map((i) => (
          <button
            key={i}
            type="button"
            className={`mini-action-btn ${eg.activeTraitPreset === i ? 'primary' : ''}`}
            onClick={() => {
              if (i === 1 && !preset2Open) {
                onMutate(engine.unlockTraitPreset2WithGems().msg);
                return;
              }
              onMutate(engine.switchTraitPreset(i as 0 | 1).msg);
            }}
          >
            方案 {i + 1}{i === 1 && !preset2Open ? <Lock size={12} aria-label="未解锁" /> : null}
          </button>
        ))}
        <span className="trait-color-label">
          保底 A+ {eg.traitPityA}/40 · S+ {eg.traitPityS}/150
        </span>
      </div>
      <div className="synergy-row">
        {(['red', 'blue', 'green', 'gold', 'purple'] as TraitColor[]).map((c) => {
          const meta = TRAIT_COLOR_META[c];
          const count = syn[c];
          const active = count >= 2;
          return (
            <div
              key={c}
              className={`synergy-pill ${active ? 'active' : ''}`}
              style={{ borderColor: active ? meta.hex : '#c9a77c' }}
              title={meta.synergyDesc}
            >
              <span className="syn-dot" style={{ background: meta.hex }} />
              {meta.name} {count}/4
            </div>
          );
        })}
      </div>

      <div className="trait-list">
        {eg.traits.map((t, idx) => {
          const gMeta = TRAIT_GRADE_META[t.grade];
          const cMeta = TRAIT_COLOR_META[t.color];
          return (
            <div key={idx} className={`trait-row ${t.locked ? 'locked' : ''}`}>
              <div className="trait-grade" style={{ background: gMeta.color }}>
                {t.grade}
              </div>
              <div className="trait-color-bar" style={{ background: cMeta.hex }} />
              <div className="trait-info">
                <span className="trait-stat">
                  {TRAIT_STAT_LABELS[t.stat]} <strong>+{Math.round(t.value * 100)}%</strong>
                </span>
                <span className="trait-color-label" style={{ color: cMeta.hex }}>
                  {cMeta.name}羁绊
                </span>
              </div>
              <button
                type="button"
                className={`trait-lock-btn ${t.locked ? 'active' : ''}`}
                onClick={() => {
                  eg.toggleTraitLock(idx);
                  onMutate();
                }}
                title={t.locked ? '取消锁定' : '锁定词条（洗练时保留）'}
              >
                {t.locked ? <Lock size={14} /> : <Unlock size={14} />}
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="reroll-big-btn"
        disabled={eg.traitPoints < rerollCost}
        onClick={() => {
          let res = engine.rerollTraits();
          if (res.needConfirm) {
            if (!window.confirm(res.msg)) return;
            res = engine.rerollTraits(true);
          }
          onMutate(res.msg);
        }}
      >
        <Dices size={16} />
        全部洗练（消耗 {rerollCost} 特性点 · 剩余 {eg.traitPoints}）
      </button>
    </div>
  );
}

const mineArt = {
  dirt: [null, '泥土'], rock: [Rock, '岩石'], ore: [Ore, '蓝矿石'],
  crystal: [Crystal, '水晶'], fork: [Fork, '叉子'], trait: [Dices, '特性点'],
  gem: [Gem, '钻石'], chest: [Chest, '宝箱'],
} satisfies Record<MineCellKind, [typeof Ore | null, string]>;

export function MiningAndResearchPanel({ engine, onMutate }: EndgamePanelProps) {
  const [mode, setMode] = useState<'mine' | 'research'>('mine');
  const [tool, setTool] = useState<'pickaxe' | 'bomb' | 'drill'>('pickaxe');
  const eg = engine.endgame;

  return (
    <div className="panel-scroll">
      <div className="mine-subbar">
        <div className="subtab-pills">
          <button
            type="button"
            className={`subtab-pill ${mode === 'mine' ? 'active' : ''}`}
            onClick={() => setMode('mine')}
          >
            <Pickaxe /> 地下挖矿 (第{eg.mineDepth}层)
          </button>
          <button
            type="button"
            className={`subtab-pill ${mode === 'research' ? 'active' : ''}`}
            onClick={() => setMode('research')}
          >
            <Flask /> 科研树 (<Ore />{eg.ore})
          </button>
        </div>

        {mode === 'mine' && (
          <button
            type="button"
            className="mini-action-btn secondary"
            onClick={() => {
              eg.refillMineTools();
              onMutate('已免费补满挖矿工具！');
            }}
          >
            <RefreshCw size={11} />
            补工具
          </button>
        )}
      </div>

      {mode === 'mine' ? (
        <>
          <div className="mine-tools">
            <button
              type="button"
              className={`mine-tool-btn ${tool === 'pickaxe' ? 'active' : ''}`}
              onClick={() => setTool('pickaxe')}
            >
              <Pickaxe size={14} /> 镐子 ({eg.pickaxes})
            </button>
            <button
              type="button"
              className={`mine-tool-btn ${tool === 'bomb' ? 'active' : ''}`}
              onClick={() => setTool('bomb')}
            >
              <Bomb size={14} /> 炸弹3×3 ({eg.bombs})
            </button>
            <button
              type="button"
              className={`mine-tool-btn ${tool === 'drill' ? 'active' : ''}`}
              onClick={() => setTool('drill')}
            >
              <Drill size={14} /> 纵列钻 ({eg.drills})
            </button>
          </div>

          <div className="mine-grid">
            {eg.mineCells.map((cell) => {
              const [CellIcon, name] = mineArt[cell.kind];
              const diggable = tool !== 'pickaxe' || eg.isCellDiggable(cell);
              return (
                <button
                  key={`${cell.row}-${cell.col}`}
                  type="button"
                  className={`mine-cell ${cell.dug ? 'dug' : ''} ${!cell.dug && diggable ? 'diggable' : ''} kind-${cell.kind}`}
                  aria-label={cell.dug ? '已挖掘' : diggable ? name : '未探明'}
                  disabled={cell.dug}
                  onClick={() => {
                    const res = engine.digMineCell(cell.row, cell.col, tool);
                    onMutate(res.msg);
                  }}
                >
                  {!cell.dug && diggable && CellIcon && <CellIcon size={23} />}
                </button>
              );
            })}
          </div>
        </>
      ) : (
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
                    onMutate(res.msg);
                  }}
                >
                  {maxed ? '已满级' : <>研究 <Ore />{cost}</>}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function VillagePanel({ engine, onMutate }: EndgamePanelProps) {
  const eg = engine.endgame;
  const pending = eg.getVillagePending();

  return (
    <div className="panel-scroll">
      <div className="village-banner">
        <div>
          <div className="village-banner-title">史莱姆战利品村落</div>
          <div className="village-banner-sub">
            已累计挂机 {pending.minutes} 分钟（蓝矿石 <Ore />{eg.ore}）
          </div>
        </div>
        <button
          type="button"
          className="mini-action-btn primary glow"
          onClick={() => {
            const msg = engine.collectVillage();
            onMutate(msg);
          }}
        >
          <Sparkles size={12} />
          一键收取
        </button>
      </div>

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
                onMutate(res.msg);
              }}
            >
              扩建 <Ore />{cost}
            </button>
          </div>
        );
      })}
    </div>
  );
}
