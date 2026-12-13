import { useState } from 'react';
import { AD_PLACEMENTS, AdPlacementId, MockAdAdapter } from '../core/AdSystem';
import { BattleEngine } from '../core/BattleEngine';
import { MockPaymentAdapter, PaymentOrder } from '../core/ShopSystem';
import {
  EVENT_PASS_MILESTONES,
  SHOP_CATALOG,
  STAGE_PASS_TIERS,
  ShopCategory,
} from '../data/shop';

interface ShopModalProps {
  engine: BattleEngine;
  maxStageReached: number;
  onMutate: (msg?: string) => void;
  onClose: () => void;
}

const PRODUCT_ART: Record<string, string> = {
  first_charge_flame: 'slime-flame',
  privilege_eternal: 'nav-summon',
  monthly_card_30d: 'comp-chrono_spirit',
  stage_pass_premium: 'hud-trophy',
};

export function ShopModal({ engine, maxStageReached, onMutate, onClose }: ShopModalProps) {
  const [tab, setTab] = useState<ShopCategory>(() =>
    !engine.shop.canClaimMonthlyCardDaily() && engine.shop.hasClaimablePassOrMonthly(maxStageReached)
      ? 'pass' : 'featured'
  );
  const [pendingOrder, setPendingOrder] = useState<PaymentOrder | null>(null);
  const [selectedPassTier, setSelectedPassTier] = useState<number>(1);
  const [passSubTab, setPassSubTab] = useState<'stage' | 'event'>('stage');

  const dayKey = engine.shop.getCurrentDayKey();
  const isAdFree = engine.shop.isAdFree();
  const activeRescue = engine.shop.getActiveRescuePack();
  const currentBiweek = engine.eventScheduler.getCurrentBiweekIndex();
  const eventPassUnlocked = engine.shop.isEventPassPremiumUnlocked(currentBiweek);
  const activeTierDef = STAGE_PASS_TIERS.find((t) => t.tier === selectedPassTier) ?? STAGE_PASS_TIERS[0];
  const activeTierPremiumUnlocked = engine.shop.isStagePassTierUnlocked(activeTierDef.tier);

  const handleClaimAd = async (placement: AdPlacementId) => {
    const res = await engine.claimAdPlacement(placement, {}, new MockAdAdapter('completed'));
    onMutate(res.msg);
  };

  const shopCtx = { currentBiweek, maxStageReached };

  const handleOpenCheckout = (productId: string) => {
    const order = engine.shop.createOrder(productId, Date.now(), shopCtx);
    if (!order) {
      const check = engine.shop.canPurchase(productId, shopCtx);
      onMutate(check.reason ?? '无法购买');
      return;
    }
    setPendingOrder(order);
  };

  const handleConfirmPay = async (outcome: 'paid' | 'cancelled') => {
    if (!pendingOrder) return;
    const productId = pendingOrder.productId;
    setPendingOrder(null);
    const res = await engine.checkoutShopProduct(productId, new MockPaymentAdapter(outcome));
    onMutate(res.msg);
  };

  const products = SHOP_CATALOG.filter((p) => {
    if (tab === 'pass') {
      return passSubTab === 'stage' ? p.id === activeTierDef.productId : p.id === 'event_pass_premium';
    }
    return p.category === tab;
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card adventure-shop" role="dialog" aria-label="冒险商城"
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3><img src="/assets/icons/hud-shop.png" width={34} alt="" />冒险商城 <small>模拟支付</small></h3>
          <button type="button" className="mini-action-btn secondary" onClick={onClose}>
            关闭
          </button>
        </div>

        <div className="subtab-pills">
          <button
            type="button"
            className={`subtab-pill ${tab === 'featured' ? 'active' : ''}`}
            onClick={() => setTab('featured')}
          >
            特惠与特权
          </button>
          <button
            type="button"
            className={`subtab-pill ${tab === 'pass' ? 'active' : ''}`}
            onClick={() => setTab('pass')}
          >
            推关战令
          </button>
          <button
            type="button"
            className={`subtab-pill ${tab === 'gems' ? 'active' : ''}`}
            onClick={() => setTab('gems')}
          >
            钻石直充
          </button>
        </div>

        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 2 }}>
          {/* 激活中的卡关破局包 */}
          {tab === 'featured' && activeRescue && (
            <div
              style={{
                border: '1px solid #f59e0b',
                borderRadius: 10,
                padding: '8px 10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 12 }}>
                <strong>[限时破局] {activeRescue.product.name}</strong> · 剩 {Math.ceil(activeRescue.remainingSec / 60)} 分
                <div style={{ opacity: 0.78 }}>{activeRescue.product.subtitle}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="mini-action-btn"
                  onClick={() => handleOpenCheckout(activeRescue.product.id)}
                >
                  ¥{activeRescue.product.priceCny}
                </button>
                <button
                  type="button"
                  className="mini-action-btn secondary"
                  onClick={() => {
                    engine.shop.dismissRescuePack();
                    onMutate('已暂闭破局补给提示');
                  }}
                >
                  略过
                </button>
              </div>
            </div>
          )}

          {/* 激励视频 / 免广直领补给区 */}
          {tab === 'featured' && (
            <div
              style={{
                border: '1px solid #d6c5b3',
                borderRadius: 10,
                padding: '8px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>每日免费补给（{isAdFree ? '永恒特权·免广直领' : '激励视频'}）</strong>
                <span style={{ opacity: 0.75 }}>
                  下档钻石 +{engine.ads.getNextDailyGemReward(dayKey)}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(
                  [
                    'shop_daily_gems',
                    'blessing_refill',
                    'offline_double',
                    'dungeon_extra_key',
                    'summon_free_pull',
                  ] as AdPlacementId[]
                ).map(
                  (pid) => {
                    const rem = engine.ads.getRemaining(pid, dayKey);
                    return (
                      <button
                        key={pid}
                        type="button"
                        className="mini-action-btn secondary"
                        disabled={rem <= 0}
                        onClick={() => void handleClaimAd(pid)}
                      >
                        {AD_PLACEMENTS[pid].name} ({rem}/{AD_PLACEMENTS[pid].dailyLimit})
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* 战令子切换（接力推关 S1~S4 / 14 天活动战令） */}
          {tab === 'pass' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                className={`mini-action-btn ${passSubTab === 'stage' ? '' : 'secondary'}`}
                onClick={() => setPassSubTab('stage')}
              >
                接力推关战令
              </button>
              <button
                type="button"
                className={`mini-action-btn ${passSubTab === 'event' ? '' : 'secondary'}`}
                onClick={() => setPassSubTab('event')}
              >
                14 天活动战令（{engine.eventScheduler.eventPassScore} 分）
              </button>
              {passSubTab === 'stage' &&
                STAGE_PASS_TIERS.map((t) => {
                  const unlocked = maxStageReached >= t.unlockMinStage;
                  return (
                    <button
                      key={t.tier}
                      type="button"
                      className={`mini-action-btn ${selectedPassTier === t.tier ? '' : 'secondary'}`}
                      disabled={!unlocked}
                      onClick={() => setSelectedPassTier(t.tier)}
                    >
                      S{t.tier} {unlocked ? '' : `(需 ${t.unlockMinStage} 关)`}
                    </button>
                  );
                })}
            </div>
          )}

          {/* 月卡每日领取条 */}
          {tab === 'featured' && engine.shop.monthlyCardDaysLeft > 0 && (
            <div
              style={{
                border: '1px solid #d6c5b3',
                borderRadius: 10,
                padding: '8px 10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ fontSize: 12 }}>
                <strong>30 天钻石月卡</strong> · 剩余 {engine.shop.monthlyCardDaysLeft} 天
              </div>
              <button
                type="button"
                className="mini-action-btn"
                disabled={!engine.shop.canClaimMonthlyCardDaily()}
                onClick={() => {
                  const res = engine.claimMonthlyCardDaily();
                  onMutate(res.msg);
                }}
              >
                {engine.shop.canClaimMonthlyCardDaily() ? '领今日 300 钻' : '今日已领'}
              </button>
            </div>
          )}

          {/* 商品列表 */}
          {products.map((p) => {
            const check = engine.shop.canPurchase(p.id, shopCtx);
            const hasDouble = engine.shop.isFirstDoubleAvailable(p.id);
            return (
              <div
                key={p.id}
                className="shop-product"
              >
                <img src={`/assets/icons/${PRODUCT_ART[p.id] ?? 'hud-gem'}.png`} width={40} alt="" />
                <div className="shop-description">
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {p.name}
                    {hasDouble && <span style={{ marginLeft: 6, fontSize: 11, color: '#ea580c' }}>[首充双倍]</span>}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.78 }}>{p.subtitle}</div>
                </div>
                <button
                  type="button"
                  className="mini-action-btn"
                  disabled={!check.ok}
                  onClick={() => handleOpenCheckout(p.id)}
                >
                  {check.ok ? `¥${p.priceCny}` : '已购'}
                </button>
              </div>
            );
          })}

          {/* 接力推关战令 10 档里程碑 */}
          {tab === 'pass' &&
            passSubTab === 'stage' &&
            activeTierDef.milestones.map((m) => {
              const reached = maxStageReached >= m.stageIndex;
              const freeClaimed = engine.shop.passFreeClaimed.has(m.stageIndex);
              const premClaimed = engine.shop.passPremiumClaimed.has(m.stageIndex);
              return (
                <div
                  key={m.stageIndex}
                  style={{
                    border: '1px solid #d6c5b3',
                    borderRadius: 10,
                    padding: '6px 10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                  }}
                >
                  <strong>
                    {m.stageLabel} {reached ? '✓' : '(未达)'}
                    {m.premiumRewards.some(r => r.type === 'slime' && r.slimeId === 'mech') && <small> · 进阶送机甲</small>}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="mini-action-btn secondary"
                      disabled={!reached || freeClaimed}
                      onClick={() => {
                        const res = engine.claimStagePassMilestone(m.stageIndex, 'free');
                        onMutate(res.msg);
                      }}
                    >
                      {freeClaimed ? '免费已领' : '领免费'}
                    </button>
                    <button
                      type="button"
                      className="mini-action-btn"
                      disabled={!reached || !activeTierPremiumUnlocked || premClaimed}
                      onClick={() => {
                        const res = engine.claimStagePassMilestone(m.stageIndex, 'premium');
                        onMutate(res.msg);
                      }}
                    >
                      {premClaimed ? '进阶已领' : activeTierPremiumUnlocked ? '领进阶' : '需解锁'}
                    </button>
                  </div>
                </div>
              );
            })}

          {/* 14 天活动战令 10 档里程碑 */}
          {tab === 'pass' &&
            passSubTab === 'event' &&
            EVENT_PASS_MILESTONES.map((m) => {
              const reached = engine.eventScheduler.eventPassScore >= m.requiredScore;
              const freeClaimed = engine.shop.eventPassFreeClaimed.has(m.tierIndex);
              const premClaimed = engine.shop.eventPassPremiumClaimed.has(m.tierIndex);
              return (
                <div
                  key={m.tierIndex}
                  style={{
                    border: '1px solid #d6c5b3',
                    borderRadius: 10,
                    padding: '6px 10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                  }}
                >
                  <strong>
                    第 {m.tierIndex + 1} 档 · {m.requiredScore} 活动分 {reached ? '✓' : '(未达)'}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="mini-action-btn secondary"
                      disabled={!reached || freeClaimed}
                      onClick={() => {
                        const res = engine.claimEventPassMilestone(m.tierIndex, 'free');
                        onMutate(res.msg);
                      }}
                    >
                      {freeClaimed ? '免费已领' : '领免费'}
                    </button>
                    <button
                      type="button"
                      className="mini-action-btn"
                      disabled={!reached || !eventPassUnlocked || premClaimed}
                      onClick={() => {
                        const res = engine.claimEventPassMilestone(m.tierIndex, 'premium');
                        onMutate(res.msg);
                      }}
                    >
                      {premClaimed ? '进阶已领' : eventPassUnlocked ? '领进阶' : '需解锁'}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        {/* 极简模拟支付确认弹窗 */}
        {pendingOrder && (
          <div className="modal-backdrop" onClick={() => setPendingOrder(null)}>
            <div className="modal-card compact" onClick={(e) => e.stopPropagation()}>
              <h4 style={{ margin: '0 0 6px' }}>模拟支付确认（测试版）</h4>
              <p style={{ margin: '0 0 4px', fontSize: 12 }}>订单号：{pendingOrder.orderId}</p>
              <p style={{ margin: '0 0 12px', fontSize: 13 }}>
                商品：<strong>{pendingOrder.productName}</strong> · 金额：<strong>¥{pendingOrder.amountCny}</strong>
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="mini-action-btn secondary"
                  onClick={() => void handleConfirmPay('cancelled')}
                >
                  取消支付
                </button>
                <button type="button" className="modal-confirm-btn" onClick={() => void handleConfirmPay('paid')}>
                  模拟支付成功
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
