import { useState } from 'react';
import { formatRewardSummary } from '../core/AchievementSystem';
import type { BattleEngine } from '../core/BattleEngine';
import { ACHIEVEMENT_CATEGORIES, AchievementCategory } from '../data/achievements';

export type AchievementModalTab = 'chains' | 'singles' | 'ranks' | 'titles';

interface AchievementModalProps {
  engine: BattleEngine;
  initialTab?: AchievementModalTab;
  onClose: () => void;
  onChanged: (msg?: string) => void;
}

export function AchievementModal({
  engine,
  initialTab = 'chains',
  onClose,
  onChanged,
}: AchievementModalProps) {
  const [tab, setTab] = useState<AchievementModalTab>(initialTab);
  const [catFilter, setCatFilter] = useState<'all' | Exclude<AchievementCategory, 'highlight'>>('all');

  const { summary, chains, singles, ranks, titles } = engine.getAchievementViews();
  const filteredChains = catFilter === 'all' ? chains : chains.filter((c) => c.category === catFilter);

  const handleClaimAll = () => {
    const res = engine.claimAllAchievements();
    onChanged(res.msg);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card achievement-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ach-header">
          <div className="ach-title-row">
            <img src="/assets/icons/hud-trophy.png" alt="成就" className="ach-header-icon" />
            <div>
              <h3>成就殿堂</h3>
              <p className="ach-subtitle">
                已完成 {summary.completedSteps}/{summary.totalSteps} 阶 · 称号 {summary.unlockedTitles}/{summary.totalTitles}
              </p>
            </div>
          </div>
          <button type="button" className="ach-close-btn" onClick={onClose}>
            关闭
          </button>
        </div>

        {/* 顶部荣誉段位汇总条 */}
        <div className="ach-rank-banner">
          <div className="ach-rank-meta">
            <span className="ach-rank-pill" style={{ borderColor: summary.currentRank.accentColor, color: summary.currentRank.accentColor }}>
              {summary.currentRank.rank}阶 · {summary.currentRank.name}
            </span>
            <span className="ach-points-text">
              点数 {summary.points}
              {summary.nextRank ? ` / ${summary.nextRank.requiredPoints}` : ' (已满阶)'}
            </span>
          </div>
          <div className="ach-progress-track">
            <div
              className="ach-progress-fill"
              style={{
                width: `${summary.rankProgressPct}%`,
                background: summary.currentRank.accentColor,
              }}
            />
          </div>
          <div className="ach-banner-footer">
            <span className="ach-equipped-note">
              当前称号：
              {summary.equippedTitle ? (
                <strong style={{ color: summary.equippedTitle.color }}>【{summary.equippedTitle.name}】</strong>
              ) : (
                '未佩戴'
              )}
            </span>
            <button
              type="button"
              className={`ach-claim-all-btn ${summary.totalClaimable > 0 ? 'ready' : ''}`}
              disabled={summary.totalClaimable === 0}
              onClick={handleClaimAll}
            >
              {summary.totalClaimable > 0 ? `一键全领 (${summary.totalClaimable})` : '暂无可领'}
            </button>
          </div>
        </div>

        {/* 主页签切换 */}
        <div className="ach-tabs">
          <button
            type="button"
            className={tab === 'chains' ? 'active' : ''}
            onClick={() => setTab('chains')}
          >
            成长长线{summary.claimableChains > 0 ? ` (${summary.claimableChains})` : ''}
          </button>
          <button
            type="button"
            className={tab === 'singles' ? 'active' : ''}
            onClick={() => setTab('singles')}
          >
            高光彩蛋{summary.claimableSingles > 0 ? ` (${summary.claimableSingles})` : ''}
          </button>
          <button
            type="button"
            className={tab === 'ranks' ? 'active' : ''}
            onClick={() => setTab('ranks')}
          >
            荣誉段位{summary.claimableRanks > 0 ? ` (${summary.claimableRanks})` : ''}
          </button>
          <button
            type="button"
            className={tab === 'titles' ? 'active' : ''}
            onClick={() => setTab('titles')}
          >
            称号柜
          </button>
        </div>

        {/* 长线分类筛选 */}
        {tab === 'chains' && (
          <div className="ach-subfilters">
            <button
              type="button"
              className={catFilter === 'all' ? 'active' : ''}
              onClick={() => setCatFilter('all')}
            >
              全部
            </button>
            {ACHIEVEMENT_CATEGORIES.filter((c) => c.id !== 'highlight').map((c) => (
              <button
                key={c.id}
                type="button"
                className={catFilter === c.id ? 'active' : ''}
                onClick={() => setCatFilter(c.id as Exclude<AchievementCategory, 'highlight'>)}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}

        {/* 列表主体 */}
        <div className="ach-list">
          {tab === 'chains' &&
            filteredChains.map((item) => {
              const rewardParts = formatRewardSummary(item.reward);
              return (
                <div key={item.id} className={`ach-card ${item.claimable ? 'claimable' : ''} ${item.allClaimed ? 'done' : ''}`}>
                  <div className="ach-card-main">
                    <div className="ach-card-head">
                      <strong>{item.name}</strong>
                      <span className="ach-tier-tag">
                        第 {item.currentTier}/{item.totalTiers} 阶
                      </span>
                      <span className="ach-pts-tag">+{item.points}点</span>
                    </div>
                    <p className="ach-card-desc">{item.desc}</p>
                    <div className="ach-progress-track slim">
                      <div className="ach-progress-fill" style={{ width: `${item.progressPct}%` }} />
                    </div>
                    <div className="ach-card-meta">
                      <span>{item.progressText}</span>
                      <span>{rewardParts.join(' · ')}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`ach-action-btn ${item.claimable ? 'ready' : ''}`}
                    disabled={!item.claimable}
                    onClick={() => {
                      const res = engine.claimAchievementChain(item.id);
                      onChanged(res.msg);
                    }}
                  >
                    {item.allClaimed ? '已满阶' : item.claimable ? '领取' : '进行中'}
                  </button>
                </div>
              );
            })}

          {tab === 'singles' &&
            singles.map((item) => {
              const rewardParts = formatRewardSummary(item.reward);
              return (
                <div
                  key={item.id}
                  className={`ach-card ${item.claimable ? 'claimable' : ''} ${item.claimed ? 'done' : ''} ${!item.revealed ? 'hidden-secret' : ''}`}
                >
                  <div className="ach-card-main">
                    <div className="ach-card-head">
                      <strong>{item.name}</strong>
                      {item.hidden && <span className="ach-secret-tag">隐藏</span>}
                      <span className="ach-pts-tag">+{item.points}点</span>
                    </div>
                    <p className="ach-card-desc">{item.desc}</p>
                    {item.revealed && (
                      <div className="ach-progress-track slim">
                        <div className="ach-progress-fill" style={{ width: `${item.progressPct}%` }} />
                      </div>
                    )}
                    <div className="ach-card-meta">
                      <span>{item.progressText}</span>
                      <span>{item.revealed ? rewardParts.join(' · ') : '达成后揭晓丰厚贺礼'}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`ach-action-btn ${item.claimable ? 'ready' : ''}`}
                    disabled={!item.claimable}
                    onClick={() => {
                      const res = engine.claimSingleAchievement(item.id);
                      onChanged(res.msg);
                    }}
                  >
                    {item.claimed ? '已领取' : item.claimable ? '领取' : item.revealed ? '未达成' : '未知'}
                  </button>
                </div>
              );
            })}

          {tab === 'ranks' &&
            ranks.map((r) => {
              const rewardParts = formatRewardSummary(r.reward);
              return (
                <div key={r.rank} className={`ach-card ${r.claimable ? 'claimable' : ''} ${r.claimed ? 'done' : ''}`}>
                  <div className="ach-card-main">
                    <div className="ach-card-head">
                      <strong style={{ color: r.accentColor }}>
                        {r.rank}阶 · {r.name}
                      </strong>
                      <span className="ach-tier-tag">需 {r.requiredPoints} 点</span>
                    </div>
                    <p className="ach-card-desc">
                      {r.rank === 1 ? '初始荣誉段位' : `晋升大礼：${rewardParts.join(' · ')}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`ach-action-btn ${r.claimable ? 'ready' : ''}`}
                    disabled={!r.claimable}
                    onClick={() => {
                      const res = engine.claimHonorRank(r.rank);
                      onChanged(res.msg);
                    }}
                  >
                    {r.claimed ? '已达成' : r.claimable ? '领大礼' : '未达成'}
                  </button>
                </div>
              );
            })}

          {tab === 'titles' &&
            titles.map((t) => (
              <div key={t.id} className={`ach-card ${t.equipped ? 'claimable' : ''}`}>
                <div className="ach-card-main">
                  <div className="ach-card-head">
                    <strong style={{ color: t.unlocked ? t.color : '#94a3b8' }}>【{t.name}】</strong>
                    <span className="ach-tier-tag">{t.unlocked ? '已解锁' : '未解锁'}</span>
                  </div>
                  <p className="ach-card-desc">{t.unlockDesc}</p>
                </div>
                <button
                  type="button"
                  className={`ach-action-btn ${t.unlocked && !t.equipped ? 'ready' : ''}`}
                  disabled={!t.unlocked}
                  onClick={() => {
                    const res = engine.equipTitle(t.equipped ? null : t.id);
                    onChanged(res.msg);
                  }}
                >
                  {!t.unlocked ? '未解锁' : t.equipped ? '卸下' : '佩戴'}
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
