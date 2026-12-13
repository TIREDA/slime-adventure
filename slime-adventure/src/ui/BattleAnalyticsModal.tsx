import { useState } from 'react';
import { BattleEngine } from '../core/BattleEngine';
import { DamageBucket } from '../core/BattleAnalytics';

interface BattleAnalyticsModalProps {
  engine: BattleEngine;
  onClose: () => void;
  onNavigateTab: (tab: 'stats' | 'slimes' | 'equip' | 'dungeons') => void;
}

const BUCKET_COLORS: Record<DamageBucket, string> = {
  hero: '#38bdf8',
  skill: '#f59e0b',
  companion: '#34d399',
  slime_ult: '#a78bfa',
  relic: '#f472b6',
};

const TAB_LABELS: Record<'stats' | 'slimes' | 'equip' | 'dungeons', string> = {
  stats: '前往成长',
  equip: '前往装备',
  slimes: '前往军团',
  dungeons: '前往冒险',
};

export function BattleAnalyticsModal({ engine, onClose, onNavigateTab }: BattleAnalyticsModalProps) {
  const [scope, setScope] = useState<'rolling' | 'boss'>('rolling');
  const { analytics, diagnosis } = engine.getAnalyticsReport();
  const report = scope === 'boss' && analytics.boss ? analytics.boss : analytics.rolling;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card analytics-modal" onClick={(e) => e.stopPropagation()}>
        <div className="analytics-header">
          <div>
            <h3>战力诊断与伤害统计</h3>
            <p className="analytics-sub">
              {scope === 'boss' && analytics.boss
                ? `${analytics.boss.bossName} · ${analytics.boss.active ? '激战中' : '最近一场'} (${report.durationSec}s)`
                : `近 ${Math.max(1, Math.round(report.durationSec))} 秒实时统计`}
            </p>
          </div>
          <button type="button" className="analytics-close-btn" onClick={onClose} aria-label="关闭">
            关闭
          </button>
        </div>

        <div className="analytics-scope-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'rolling'}
            className={`analytics-tab-btn ${scope === 'rolling' ? 'active' : ''}`}
            onClick={() => setScope('rolling')}
          >
            近 30 秒实时
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'boss'}
            disabled={!analytics.boss}
            className={`analytics-tab-btn ${scope === 'boss' ? 'active' : ''}`}
            onClick={() => setScope('boss')}
          >
            {analytics.boss ? '最近首领战' : '暂无首领记录'}
          </button>
        </div>

        <div className="analytics-kpi-row">
          <div className="analytics-kpi">
            <span>当前秒伤 (DPS)</span>
            <strong>{report.dps.format()}/s</strong>
          </div>
          <div className="analytics-kpi">
            <span>统计总伤害</span>
            <strong>{report.totalDamage.format()}</strong>
          </div>
          <div className="analytics-kpi">
            <span>首领峰值秒伤</span>
            <strong>{analytics.peakBossDps.gt(0) ? `${analytics.peakBossDps.format()}/s` : '--'}</strong>
          </div>
        </div>

        <div className="analytics-section">
          <div className="analytics-section-title">伤害来源构成</div>
          <div className="analytics-bars">
            {report.buckets.map((item) => {
              const pct = Math.round(item.share * 100);
              return (
                <div key={item.bucket} className="analytics-bar-row">
                  <div className="analytics-bar-meta">
                    <span className="analytics-bar-name">
                      <i className="analytics-dot" style={{ background: BUCKET_COLORS[item.bucket] }} />
                      {item.label}
                    </span>
                    <span className="analytics-bar-val">
                      {item.dps.format()}/s · {pct}%
                    </span>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{
                        width: `${Math.max(item.total.gt(0) ? 2 : 0, pct)}%`,
                        background: BUCKET_COLORS[item.bucket],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="analytics-section">
          <div className="analytics-section-title">六大乘区诊断</div>
          <div className="analytics-mult-grid">
            {diagnosis.items.map((m) => {
              const isWeak = m.id === diagnosis.weakest.id;
              return (
                <div key={m.id} className={`analytics-mult-card ${isWeak ? 'weak' : ''}`}>
                  <span className="mult-name">{m.name}</span>
                  <strong className="mult-val">{m.valueText}</strong>
                  {isWeak && <span className="mult-badge">优先补强</span>}
                </div>
              );
            })}
          </div>
          <div className="analytics-advice">
            <p>{diagnosis.weakest.tip}</p>
            <button
              type="button"
              className="mini-action-btn primary"
              onClick={() => {
                onClose();
                onNavigateTab(diagnosis.weakest.targetTab);
              }}
            >
              {TAB_LABELS[diagnosis.weakest.targetTab]}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
