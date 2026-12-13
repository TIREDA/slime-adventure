import {
  MONTHLY_CARD_DAILY_GEMS,
  PERM_BADGE_CAPS,
  PermBadgeStatKey,
  SHOP_CATALOG,
  STAGE_PASS_MILESTONES,
  ShopProductDef,
  ShopReward,
  getShopProduct,
} from '../data/shop';
import { ShopSaveData } from './SaveProtocol';

export interface PaymentOrder {
  orderId: string;
  productId: string;
  productName: string;
  amountCny: number;
  createdAt: number;
}

export interface PaymentResult {
  status: 'paid' | 'cancelled' | 'failed';
  orderId: string;
  reason?: string;
}

export interface PaymentAdapter {
  requestPayment(order: PaymentOrder): Promise<PaymentResult>;
}

/**
 * 测试期模拟支付适配器（支持一键指定成功/取消，未来上线期无缝替换为真实网关）
 */
export class MockPaymentAdapter implements PaymentAdapter {
  private outcome: 'paid' | 'cancelled';

  constructor(outcome: 'paid' | 'cancelled' = 'paid') {
    this.outcome = outcome;
  }

  public async requestPayment(order: PaymentOrder): Promise<PaymentResult> {
    if (this.outcome === 'cancelled') {
      return { status: 'cancelled', orderId: order.orderId, reason: '用户取消支付' };
    }
    return { status: 'paid', orderId: order.orderId };
  }
}

export interface HttpPaymentAdapterOptions {
  createOrderUrl: string;
  verifyOrderUrl: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * 标准 HTTP 支付网关适配器（对接服务端下单与验单）
 */
export class HttpPaymentAdapter implements PaymentAdapter {
  private readonly options: HttpPaymentAdapterOptions;

  constructor(options: HttpPaymentAdapterOptions) {
    this.options = options;
  }

  public async requestPayment(order: PaymentOrder): Promise<PaymentResult> {
    const fetchFn = this.options.fetchImpl ?? globalThis.fetch;
    if (typeof fetchFn !== 'function') {
      return { status: 'failed', orderId: order.orderId, reason: '当前运行环境不支持 fetch' };
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutMs = this.options.timeoutMs ?? 15_000;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const createRes = await fetchFn(this.options.createOrderUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
        signal: controller?.signal,
      });
      if (!createRes.ok) {
        return { status: 'failed', orderId: order.orderId, reason: `下单请求失败 (${createRes.status})` };
      }
      const created = (await createRes.json()) as {
        status?: 'paid' | 'cancelled' | 'failed';
        gatewayOrderId?: string;
        reason?: string;
      };
      if (created.status === 'cancelled' || created.status === 'failed') {
        return { status: created.status, orderId: order.orderId, reason: created.reason };
      }

      const verifyRes = await fetchFn(this.options.verifyOrderUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.orderId,
          productId: order.productId,
          gatewayOrderId: created.gatewayOrderId,
        }),
        signal: controller?.signal,
      });
      if (!verifyRes.ok) {
        return { status: 'failed', orderId: order.orderId, reason: `验单请求失败 (${verifyRes.status})` };
      }
      const verified = (await verifyRes.json()) as {
        status?: 'paid' | 'cancelled' | 'failed';
        reason?: string;
      };
      if (verified.status === 'paid') {
        return { status: 'paid', orderId: order.orderId };
      }
      return {
        status: verified.status === 'cancelled' ? 'cancelled' : 'failed',
        orderId: order.orderId,
        reason: verified.reason ?? '支付校验未通过',
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '网络异常';
      return { status: 'failed', orderId: order.orderId, reason: msg };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}

export function getDayKey(now = Date.now(), dayOffset = 0): string {
  const adjusted = new Date(now + dayOffset * 86_400_000);
  const y = adjusted.getUTCFullYear();
  const m = String(adjusted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(adjusted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export class ShopSystem {
  public purchaseCounts: Record<string, number> = {};
  public firstDoubleUsed: Record<string, boolean> = {};
  public privileges = {
    permanentBlessings: false,
    offlineCap12h: false,
    extraDailyKey: false,
  };
  public monthlyCardDaysLeft = 0;
  public monthlyCardLastClaimDay: string | null = null;
  public passPremiumUnlocked = false;
  public passFreeClaimed: Set<number> = new Set();
  public passPremiumClaimed: Set<number> = new Set();
  public permStatBadges: Record<string, number> = {};
  public dayOffset = 0;

  private orderSeq = 1;

  constructor(saved?: ShopSaveData | null) {
    if (saved) {
      this.purchaseCounts = { ...(saved.purchaseCounts ?? {}) };
      this.firstDoubleUsed = { ...(saved.firstDoubleUsed ?? {}) };
      this.privileges = {
        permanentBlessings: Boolean(saved.privileges?.permanentBlessings),
        offlineCap12h: Boolean(saved.privileges?.offlineCap12h),
        extraDailyKey: Boolean(saved.privileges?.extraDailyKey),
      };
      this.monthlyCardDaysLeft = Math.max(0, Math.floor(saved.monthlyCardDaysLeft || 0));
      this.monthlyCardLastClaimDay = saved.monthlyCardLastClaimDay ?? null;
      this.passPremiumUnlocked = Boolean(saved.passPremiumUnlocked);
      this.passFreeClaimed = new Set(Array.isArray(saved.passFreeClaimed) ? saved.passFreeClaimed : []);
      this.passPremiumClaimed = new Set(
        Array.isArray(saved.passPremiumClaimed) ? saved.passPremiumClaimed : []
      );
      this.permStatBadges = { ...(saved.permStatBadges ?? {}) };
      this.dayOffset = Math.max(0, Math.floor(saved.dayOffset || 0));
    }
  }

  public exportSave(): ShopSaveData {
    return {
      purchaseCounts: { ...this.purchaseCounts },
      firstDoubleUsed: { ...this.firstDoubleUsed },
      privileges: { ...this.privileges },
      monthlyCardDaysLeft: this.monthlyCardDaysLeft,
      monthlyCardLastClaimDay: this.monthlyCardLastClaimDay,
      passPremiumUnlocked: this.passPremiumUnlocked,
      passFreeClaimed: Array.from(this.passFreeClaimed).sort((a, b) => a - b),
      passPremiumClaimed: Array.from(this.passPremiumClaimed).sort((a, b) => a - b),
      permStatBadges: { ...this.permStatBadges },
      dayOffset: this.dayOffset,
    };
  }

  public getCurrentDayKey(now = Date.now()): string {
    return getDayKey(now, this.dayOffset);
  }

  public getPurchaseCount(productId: string): number {
    return this.purchaseCounts[productId] ?? 0;
  }

  public canPurchase(productId: string): { ok: boolean; reason?: string; product?: ShopProductDef } {
    const product = getShopProduct(productId);
    if (!product) return { ok: false, reason: '未知商品' };
    if (product.purchaseLimit !== null && this.getPurchaseCount(productId) >= product.purchaseLimit) {
      return { ok: false, reason: '已达购买上限', product };
    }
    return { ok: true, product };
  }

  public isFirstDoubleAvailable(productId: string): boolean {
    const product = getShopProduct(productId);
    if (!product || !product.firstDoubleGems) return false;
    return !this.firstDoubleUsed[productId];
  }

  public createOrder(productId: string, now = Date.now()): PaymentOrder | null {
    const check = this.canPurchase(productId);
    if (!check.ok || !check.product) return null;
    const orderId = `ORD-${now}-${this.orderSeq++}`;
    return {
      orderId,
      productId: check.product.id,
      productName: check.product.name,
      amountCny: check.product.priceCny,
      createdAt: now,
    };
  }

  /**
   * 支付成功后完成商城侧记账，并返回需要由 BattleEngine 发放的完整奖励清单
   */
  public fulfillOrder(productId: string): {
    ok: boolean;
    reason?: string;
    rewards: ShopReward[];
    triggeredFirstDouble: boolean;
  } {
    const check = this.canPurchase(productId);
    if (!check.ok || !check.product) {
      return { ok: false, reason: check.reason, rewards: [], triggeredFirstDouble: false };
    }

    const product = check.product;
    this.purchaseCounts[productId] = this.getPurchaseCount(productId) + 1;

    const rewards: ShopReward[] = [...product.rewards];
    let triggeredFirstDouble = false;
    if (product.firstDoubleGems && !this.firstDoubleUsed[productId]) {
      this.firstDoubleUsed[productId] = true;
      triggeredFirstDouble = true;
      rewards.push({ type: 'currency', currency: 'gems', amount: product.firstDoubleGems });
    }

    // 处理商城内部状态类原语（特权、月卡、战令解锁、战力徽章）
    for (const r of rewards) {
      if (r.type === 'privilege') {
        this.privileges[r.privilege] = true;
      } else if (r.type === 'monthly_card') {
        this.monthlyCardDaysLeft += r.days;
      } else if (r.type === 'stage_pass_unlock') {
        this.passPremiumUnlocked = true;
      } else if (r.type === 'perm_stat_badge') {
        this.permStatBadges[`${r.stat}:${r.badgeId}`] = r.bonus;
      }
    }

    return { ok: true, rewards, triggeredFirstDouble };
  }

  public canClaimMonthlyCardDaily(now = Date.now()): boolean {
    if (this.monthlyCardDaysLeft <= 0) return false;
    return this.monthlyCardLastClaimDay !== this.getCurrentDayKey(now);
  }

  public claimMonthlyCardDaily(now = Date.now()): { ok: boolean; gems: number; reason?: string } {
    if (this.monthlyCardDaysLeft <= 0) {
      return { ok: false, gems: 0, reason: '未激活钻石月卡' };
    }
    const today = this.getCurrentDayKey(now);
    if (this.monthlyCardLastClaimDay === today) {
      return { ok: false, gems: 0, reason: '今日月卡钻石已领取' };
    }
    this.monthlyCardLastClaimDay = today;
    this.monthlyCardDaysLeft -= 1;
    return { ok: true, gems: MONTHLY_CARD_DAILY_GEMS };
  }

  public canClaimStagePass(
    stageIndex: number,
    track: 'free' | 'premium',
    maxStageReached: number
  ): { ok: boolean; reason?: string } {
    const milestone = STAGE_PASS_MILESTONES.find((m) => m.stageIndex === stageIndex);
    if (!milestone) return { ok: false, reason: '无效战令档位' };
    if (maxStageReached < stageIndex) {
      return { ok: false, reason: `需先到达 ${milestone.stageLabel}` };
    }
    if (track === 'premium' && !this.passPremiumUnlocked) {
      return { ok: false, reason: '需先解锁推关战令进阶轨' };
    }
    const claimedSet = track === 'free' ? this.passFreeClaimed : this.passPremiumClaimed;
    if (claimedSet.has(stageIndex)) {
      return { ok: false, reason: '该档位奖励已领取' };
    }
    return { ok: true };
  }

  public claimStagePass(
    stageIndex: number,
    track: 'free' | 'premium',
    maxStageReached: number
  ): { ok: boolean; reason?: string; rewards: ShopReward[] } {
    const check = this.canClaimStagePass(stageIndex, track, maxStageReached);
    if (!check.ok) return { ok: false, reason: check.reason, rewards: [] };
    const milestone = STAGE_PASS_MILESTONES.find((m) => m.stageIndex === stageIndex)!;
    if (track === 'free') {
      this.passFreeClaimed.add(stageIndex);
      return { ok: true, rewards: [...milestone.freeRewards] };
    }
    this.passPremiumClaimed.add(stageIndex);
    return { ok: true, rewards: [...milestone.premiumRewards] };
  }

  /**
   * 预留战力徽章乘区：统一加法叠加并施加硬性上限阀门
   */
  public getPermBadgeBonuses(): Record<PermBadgeStatKey, number> {
    const totals: Record<PermBadgeStatKey, number> = { atk: 0, bossDmg: 0 };
    for (const [key, val] of Object.entries(this.permStatBadges)) {
      const stat = key.split(':')[0] as PermBadgeStatKey;
      if (stat in totals) {
        totals[stat] += Math.max(0, val);
      }
    }
    totals.atk = Math.min(PERM_BADGE_CAPS.atk, totals.atk);
    totals.bossDmg = Math.min(PERM_BADGE_CAPS.bossDmg, totals.bossDmg);
    return totals;
  }

  public getOfflineCapMinutes(): number {
    return this.privileges.offlineCap12h ? 720 : 480;
  }

  public getExtraDailyDungeonKeys(): number {
    return this.privileges.extraDailyKey ? 1 : 0;
  }

  public hasClaimablePassOrMonthly(maxStageReached: number, now = Date.now()): boolean {
    if (this.canClaimMonthlyCardDaily(now)) return true;
    for (const m of STAGE_PASS_MILESTONES) {
      if (maxStageReached < m.stageIndex) continue;
      if (!this.passFreeClaimed.has(m.stageIndex)) return true;
      if (this.passPremiumUnlocked && !this.passPremiumClaimed.has(m.stageIndex)) return true;
    }
    return false;
  }

  public advanceTestDay(): string {
    this.dayOffset += 1;
    return this.getCurrentDayKey();
  }

  public getCatalog(): ShopProductDef[] {
    return SHOP_CATALOG;
  }
}
