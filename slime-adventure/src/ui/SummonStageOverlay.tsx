import { useEffect, useState } from 'react';
import { Sparkles } from './GameIcons';
import { soundFX } from '../audio/SoundFX';
import { GachaPullResult, SummonAnimationTier } from '../core/CollectionSystem';
import { RARITY_MAP } from '../data/catalog';
import { collectionArt } from './collectionArt';

interface SummonStageOverlayProps {
  tier: Exclude<SummonAnimationTier, 'normal'>;
  featured: GachaPullResult;
  onComplete: () => void;
}

const SKIP_LOCK_MS = 600;

export function SummonStageOverlay({ tier, featured, onComplete }: SummonStageOverlayProps) {
  const [phase, setPhase] = useState<'charge' | 'burst'>('charge');
  const [skipUnlocked, setSkipUnlocked] = useState(tier === 'gold');
  const rarity = RARITY_MAP[featured.rarity];

  useEffect(() => {
    let burstTimer: number | undefined;
    let endTimer: number | undefined;
    let skipTimer: number | undefined;

    if (tier === 'gold') {
      setPhase('burst');
      soundFX.playSummonGold();
      endTimer = window.setTimeout(onComplete, 1150);
    } else {
      setPhase('charge');
      soundFX.playSummonCharge();
      skipTimer = window.setTimeout(() => setSkipUnlocked(true), SKIP_LOCK_MS);
      burstTimer = window.setTimeout(() => {
        setPhase('burst');
        if (tier === 'mythic') {
          soundFX.playSummonMythic();
        } else {
          soundFX.playSummonExotic();
        }
      }, 420);
      endTimer = window.setTimeout(onComplete, tier === 'exotic' ? 2600 : 2250);
    }

    return () => {
      if (burstTimer) window.clearTimeout(burstTimer);
      if (endTimer) window.clearTimeout(endTimer);
      if (skipTimer) window.clearTimeout(skipTimer);
    };
  }, [tier, featured.id, onComplete]);

  return (
    <div
      className={`summon-stage-overlay tier-${tier} phase-${phase}`}
      onClick={() => {
        if (skipUnlocked && phase === 'burst') onComplete();
      }}
    >
      {/* 背景粒子与光环 */}
      <div className="summon-stage-backdrop" aria-hidden="true">
        {tier === 'gold' && <div className="summon-gold-pillar" />}
        {tier === 'mythic' && (
          <>
            <div className="summon-mythic-circle" />
            <div className="summon-mythic-slash" />
          </>
        )}
        {tier === 'exotic' && (
          <>
            <div className="summon-exotic-singularity" />
            <div className="summon-exotic-aurora" />
            <div className="summon-exotic-ring" />
          </>
        )}
      </div>

      {/* 右上角跳过（红/彩前 0.6s 防误触锁定） */}
      <button
        type="button"
        className={`summon-skip-btn ${skipUnlocked ? 'unlocked' : 'locked'}`}
        disabled={!skipUnlocked}
        onClick={(e) => {
          e.stopPropagation();
          if (skipUnlocked) onComplete();
        }}
      >
        {skipUnlocked ? '跳过演出' : '高能出货中…'}
      </button>

      {/* 核心登场区域 */}
      <div className="summon-stage-center">
        {phase === 'charge' ? (
          <div className="summon-charge-hint">
            <Sparkles size={22} />
            <span>{tier === 'exotic' ? '星海共鸣坍缩中…' : '猩红魔法阵蓄力中…'}</span>
          </div>
        ) : (
          <div className="summon-featured-reveal">
            <div className="summon-tier-stamp">
              {tier === 'exotic' ? 'EXOTIC · 永恒' : tier === 'mythic' ? 'MYTHIC · 神话' : 'LEGEND · 传说'}
            </div>
            <div
              className="summon-featured-frame"
              style={{
                borderColor: rarity.border,
                boxShadow: `0 0 36px ${rarity.glow}`,
              }}
            >
              <img src={collectionArt(featured.pool, featured.id)} alt={featured.name} />
            </div>
            <div className="summon-featured-name" style={{ color: '#fff' }}>
              {featured.name}
            </div>
            <div className="summon-featured-tags">
              {featured.isAncient && <span className="summon-tag ancient"><Sparkles /> 太古变异</span>}
              {featured.isWishlistHit && <span className="summon-tag wishlist"><Sparkles /> 心愿单命中</span>}
              {featured.isNew && <span className="summon-tag new">NEW</span>}
            </div>
            {skipUnlocked && <div className="summon-tap-continue">轻触任意处查看全部结果</div>}
          </div>
        )}
      </div>
    </div>
  );
}
