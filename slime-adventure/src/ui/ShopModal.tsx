import { useState } from 'react';
import { BattleEngine } from '../core/BattleEngine';
import { MockPaymentAdapter, PaymentOrder } from '../core/ShopSystem';
import { SHOP_CATALOG, STAGE_PASS_MILESTONES, ShopCategory } from '../data/shop';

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

  const handleOpenCheckout = (productId: string) => {
    const order = engine.shop.createOrder(productId);
    if (!order) {
      const check = engine.shop.canPurchase(productId);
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

  const products = SHOP_CATALOG.filter((p) => p.category === tab);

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
            const check = engine.shop.canPurchase(p.id);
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

          {/* 推关战令 10 档里程碑 */}
          {tab === 'pass' &&
            STAGE_PASS_MILESTONES.map((m) => {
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
                      disabled={!reached || !engine.shop.passPremiumUnlocked || premClaimed}
                      onClick={() => {
                        const res = engine.claimStagePassMilestone(m.stageIndex, 'premium');
                        onMutate(res.msg);
                      }}
                    >
                      {premClaimed ? '进阶已领' : engine.shop.passPremiumUnlocked ? '领进阶' : '需解锁'}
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
