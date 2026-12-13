import {
  ALL_STAGE_PASS_MILESTONES,
  EVENT_PASS_MILESTONES,
  MONTHLY_CARD_DAILY_GEMS,
  PERM_BADGE_CAPS,
  PermBadgeStatKey,
  SHOP_CATALOG,
  STAGE_PASS_TIERS,
  ShopProductDef,
  ShopReward,
  StagePassTierDef,
  getShopProduct,
  getStagePassTierByStage,
} from '../data/shop';
import { ShopSaveData, TriggeredPackState } from './SaveProtocol';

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

export const RESCUE_PACK_DURATION_MS = 2 * 3600 * 1000;
export const RESCUE_PACK_COOLDOWN_MS = 24 * 3600 * 1000;
export const RESCUE_PACK_FAIL_THRESHOLD = 3;
export const RESCUE_PACK_MIN_STAGE = 11; // 2-1 起触发

export class ShopSystem {
  public purchaseCounts: Record<string, number> = {};
  public firstDoubleUsed: Record<string, boolean> = {};
  public privileges = {
    permanentBlessings: false,
    offlineCap12h: false,
    extraDailyKey: false,
    adFree: false,
  };
  public monthlyCardDaysLeft = 0;
  public monthlyCardLastClaimDay: string | null = null;
  public passPremiumUnlocked = false;
  public stagePassTiersUnlocked: Set<number> = new Set();
  public passFreeClaimed: Set<number> = new Set();
  public passPremiumClaimed: Set<number> = new Set();
  public eventPassPeriodBiweek: number | null = null;
  public eventPassUnlockedBiweek: number | null = null;
  public eventPassFreeClaimed: Set<number> = new Set();
  public eventPassPremiumClaimed: Set<number> = new Set();
  public triggeredPack: TriggeredPackState = {
    activeProductId: null,
    triggeredStageIndex: 0,
    expiresAt: 0,
    lastTriggeredAt: 0,
    consecutiveBossFails: 0,
  };
  public permStatBadges: Record<string, number> = {};
  public dayOffset = 0;

  private orderSeq = 1;

  constructor(saved?: ShopSaveData | null) {
    if (saved) {
      this.purchaseCounts = { ...(saved.purchaseCounts ?? {}) };
      this.firstDoubleUsed = { ...(saved.firstDoubleUsed ?? {}) };
      const permBless = Boolean(saved.privileges?.permanentBlessings);
      this.privileges = {
        permanentBlessings: permBless,
        offlineCap12h: Boolean(saved.privileges?.offlineCap12h),
        extraDailyKey: Boolean(saved.privileges?.extraDailyKey),
        // 方案 A：已持有永恒祝福的老存档自动享受全游戏免广直领
        adFree: Boolean(saved.privileges?.adFree) || permBless,
      };
      this.monthlyCardDaysLeft = Math.max(0, Math.floor(saved.monthlyCardDaysLeft || 0));
      this.monthlyCardLastClaimDay = saved.monthlyCardLastClaimDay ?? null;
      this.passPremiumUnlocked = Boolean(saved.passPremiumUnlocked);
      this.stagePassTiersUnlocked = new Set(
        Array.isArray(saved.stagePassTiersUnlocked) ? saved.stagePassTiersUnlocked : []
      );
      if (this.passPremiumUnlocked) {
        this.stagePassTiersUnlocked.add(1);
      }
      this.passFreeClaimed = new Set(Array.isArray(saved.passFreeClaimed) ? saved.passFreeClaimed : []);
      this.passPremiumClaimed = new Set(
        Array.isArray(saved.passPremiumClaimed) ? saved.passPremiumClaimed : []
      );
      this.eventPassPeriodBiweek =
        typeof saved.eventPassPeriodBiweek === 'number'
          ? saved.eventPassPeriodBiweek
          : typeof saved.eventPassUnlockedBiweek === 'number'
            ? saved.eventPassUnlockedBiweek
            : null;
      this.eventPassUnlockedBiweek =
        typeof saved.eventPassUnlockedBiweek === 'number' ? saved.eventPassUnlockedBiweek : null;
      this.eventPassFreeClaimed = new Set(
        Array.isArray(saved.eventPassFreeClaimed) ? saved.eventPassFreeClaimed : []
      );
      this.eventPassPremiumClaimed = new Set(
        Array.isArray(saved.eventPassPremiumClaimed) ? saved.eventPassPremiumClaimed : []
      );
      if (saved.triggeredPack) {
        this.triggeredPack = {
          activeProductId: saved.triggeredPack.activeProductId ?? null,
          triggeredStageIndex: Math.max(0, Math.floor(saved.triggeredPack.triggeredStageIndex || 0)),
          expiresAt: Math.max(0, Math.floor(saved.triggeredPack.expiresAt || 0)),
          lastTriggeredAt: Math.max(0, Math.floor(saved.triggeredPack.lastTriggeredAt || 0)),
          consecutiveBossFails: Math.max(0, Math.floor(saved.triggeredPack.consecutiveBossFails || 0)),
        };
      }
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
      passPremiumUnlocked: this.passPremiumUnlocked || this.stagePassTiersUnlocked.has(1),
      stagePassTiersUnlocked: Array.from(this.stagePassTiersUnlocked).sort((a, b) => a - b),
      passFreeClaimed: Array.from(this.passFreeClaimed).sort((a, b) => a - b),
      passPremiumClaimed: Array.from(this.passPremiumClaimed).sort((a, b) => a - b),
      eventPassPeriodBiweek: this.eventPassPeriodBiweek,
      eventPassUnlockedBiweek: this.eventPassUnlockedBiweek,
      eventPassFreeClaimed: Array.from(this.eventPassFreeClaimed).sort((a, b) => a - b),
      eventPassPremiumClaimed: Array.from(this.eventPassPremiumClaimed).sort((a, b) => a - b),
      triggeredPack: { ...this.triggeredPack },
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

  public canPurchase(
    productId: string,
    context?: { currentBiweek?: number; maxStageReached?: number }
  ): { ok: boolean; reason?: string; product?: ShopProductDef } {
    const product = getShopProduct(productId);
    if (!product) return { ok: false, reason: '未知商品' };
    if (product.purchaseLimit !== null && this.getPurchaseCount(productId) >= product.purchaseLimit) {
      return { ok: false, reason: '已达购买上限', product };
    }
    if (productId === 'event_pass_premium' && context?.currentBiweek !== undefined) {
      this.syncEventPassPeriod(context.currentBiweek);
      if (this.eventPassUnlockedBiweek === context.currentBiweek) {
        return { ok: false, reason: '当期活动战令已解锁', product };
      }
    }
    if (context?.maxStageReached !== undefined) {
      const tierDef = STAGE_PASS_TIERS.find((t) => t.productId === productId);
      if (tierDef && context.maxStageReached < tierDef.unlockMinStage) {
        return { ok: false, reason: `需先到达第 ${tierDef.unlockMinStage} 关解锁 S${tierDef.tier}`, product };
      }
    }
    return { ok: true, product };
  }

  public isFirstDoubleAvailable(productId: string): boolean {
    const product = getShopProduct(productId);
    if (!product || !product.firstDoubleGems) return false;
    return !this.firstDoubleUsed[productId];
  }

  public createOrder(
    productId: string,
    now = Date.now(),
    context?: { currentBiweek?: number; maxStageReached?: number }
  ): PaymentOrder | null {
    const check = this.canPurchase(productId, context);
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
  public fulfillOrder(
    productId: string,
    context?: { currentBiweek?: number; maxStageReached?: number }
  ): {
    ok: boolean;
    reason?: string;
    rewards: ShopReward[];
    triggeredFirstDouble: boolean;
  } {
    const check = this.canPurchase(productId, context);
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
        if (r.privilege === 'permanentBlessings') {
          this.privileges.adFree = true;
        }
      } else if (r.type === 'monthly_card') {
        this.monthlyCardDaysLeft += r.days;
      } else if (r.type === 'stage_pass_unlock') {
        const tier = r.tier ?? 1;
        this.stagePassTiersUnlocked.add(tier);
        if (tier === 1) this.passPremiumUnlocked = true;
      } else if (r.type === 'event_pass_unlock') {
        const biweek = context?.currentBiweek ?? 0;
        this.syncEventPassPeriod(biweek);
        this.eventPassUnlockedBiweek = biweek;
      } else if (r.type === 'perm_stat_badge') {
        this.permStatBadges[`${r.stat}:${r.badgeId}`] = r.bonus;
      }
    }

    // 购买卡关破局包后立即关闭当前弹窗提示
    if (product.category === 'rescue' && this.triggeredPack.activeProductId === productId) {
      this.triggeredPack.activeProductId = null;
      this.triggeredPack.expiresAt = 0;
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

  public isStagePassTierUnlocked(tier: number): boolean {
    if (tier === 1 && this.passPremiumUnlocked) return true;
    return this.stagePassTiersUnlocked.has(tier);
  }

  public getUnlockedStagePassTiers(maxStageReached: number): StagePassTierDef[] {
    return STAGE_PASS_TIERS.filter((t) => maxStageReached >= t.unlockMinStage);
  }

  public canClaimStagePass(
    stageIndex: number,
    track: 'free' | 'premium',
    maxStageReached: number
  ): { ok: boolean; reason?: string } {
    const milestone = ALL_STAGE_PASS_MILESTONES.find((m) => m.stageIndex === stageIndex);
    if (!milestone) return { ok: false, reason: '无效战令档位' };
    if (maxStageReached < stageIndex) {
      return { ok: false, reason: `需先到达 ${milestone.stageLabel}` };
    }
    const tierDef = getStagePassTierByStage(stageIndex);
    const tier = tierDef?.tier ?? 1;
    if (track === 'premium' && !this.isStagePassTierUnlocked(tier)) {
      return { ok: false, reason: `需先解锁推关战令 S${tier} 进阶轨` };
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
    const milestone = ALL_STAGE_PASS_MILESTONES.find((m) => m.stageIndex === stageIndex)!;
    if (track === 'free') {
      this.passFreeClaimed.add(stageIndex);
      return { ok: true, rewards: [...milestone.freeRewards] };
    }
    this.passPremiumClaimed.add(stageIndex);
    return { ok: true, rewards: [...milestone.premiumRewards] };
  }

  public syncEventPassPeriod(currentBiweek: number): void {
    if (this.eventPassPeriodBiweek === null) {
      this.eventPassPeriodBiweek = currentBiweek;
      return;
    }
    if (this.eventPassPeriodBiweek !== currentBiweek) {
      this.eventPassPeriodBiweek = currentBiweek;
      this.eventPassUnlockedBiweek = null;
      this.eventPassFreeClaimed.clear();
      this.eventPassPremiumClaimed.clear();
    }
  }

  public isEventPassPremiumUnlocked(currentBiweek: number): boolean {
    return this.eventPassUnlockedBiweek === currentBiweek;
  }

  public canClaimEventPass(
    tierIndex: number,
    track: 'free' | 'premium',
    eventPassScore: number,
    currentBiweek: number
  ): { ok: boolean; reason?: string } {
    this.syncEventPassPeriod(currentBiweek);
    const ms = EVENT_PASS_MILESTONES[tierIndex];
    if (!ms) return { ok: false, reason: '无效活动战令档位' };
    if (eventPassScore < ms.requiredScore) {
      return { ok: false, reason: `需达到 ${ms.requiredScore} 活动积分` };
    }
    if (track === 'premium' && !this.isEventPassPremiumUnlocked(currentBiweek)) {
      return { ok: false, reason: '需先解锁当期活动战令进阶轨' };
    }
    const set = track === 'free' ? this.eventPassFreeClaimed : this.eventPassPremiumClaimed;
    if (set.has(tierIndex)) return { ok: false, reason: '该档位已领取' };
    return { ok: true };
  }

  public claimEventPass(
    tierIndex: number,
    track: 'free' | 'premium',
    eventPassScore: number,
    currentBiweek: number
  ): { ok: boolean; reason?: string; rewards: ShopReward[] } {
    const check = this.canClaimEventPass(tierIndex, track, eventPassScore, currentBiweek);
    if (!check.ok) return { ok: false, reason: check.reason, rewards: [] };
    const ms = EVENT_PASS_MILESTONES[tierIndex];
    if (track === 'free') {
      this.eventPassFreeClaimed.add(tierIndex);
      return { ok: true, rewards: [...ms.freeRewards] };
    }
    this.eventPassPremiumClaimed.add(tierIndex);
    return { ok: true, rewards: [...ms.premiumRewards] };
  }

  public recordBossOutcome(
    stageIndex: number,
    victory: boolean,
    now = Date.now()
  ): { triggered: boolean; product?: ShopProductDef } {
    if (victory) {
      this.triggeredPack.consecutiveBossFails = 0;
      return { triggered: false };
    }
    if (stageIndex < RESCUE_PACK_MIN_STAGE) {
      return { triggered: false };
    }
    if (this.triggeredPack.triggeredStageIndex !== stageIndex) {
      this.triggeredPack.triggeredStageIndex = stageIndex;
      this.triggeredPack.consecutiveBossFails = 1;
    } else {
      this.triggeredPack.consecutiveBossFails += 1;
    }

    if (this.triggeredPack.consecutiveBossFails < RESCUE_PACK_FAIL_THRESHOLD) {
      return { triggered: false };
    }

    // 防骚扰：24 小时冷却内不重复触发
    if (this.triggeredPack.lastTriggeredAt > 0 && now - this.triggeredPack.lastTriggeredAt < RESCUE_PACK_COOLDOWN_MS) {
      return { triggered: false };
    }

    const productId = stageIndex >= 41 ? 'rescue_pack_18' : 'rescue_pack_6';
    const product = getShopProduct(productId);
    if (!product) return { triggered: false };

    this.triggeredPack.activeProductId = productId;
    this.triggeredPack.expiresAt = now + RESCUE_PACK_DURATION_MS;
    this.triggeredPack.lastTriggeredAt = now;
    this.triggeredPack.consecutiveBossFails = 0;
    return { triggered: true, product };
  }

  public getActiveRescuePack(now = Date.now()): { product: ShopProductDef; remainingSec: number } | null {
    if (!this.triggeredPack.activeProductId) return null;
    if (now >= this.triggeredPack.expiresAt) {
      this.triggeredPack.activeProductId = null;
      this.triggeredPack.expiresAt = 0;
      return null;
    }
    const product = getShopProduct(this.triggeredPack.activeProductId);
    if (!product) return null;
    return {
      product,
      remainingSec: Math.max(0, Math.ceil((this.triggeredPack.expiresAt - now) / 1000)),
    };
  }

  public dismissRescuePack(): void {
    this.triggeredPack.activeProductId = null;
    this.triggeredPack.expiresAt = 0;
  }

  public isAdFree(): boolean {
    return this.privileges.adFree || this.privileges.permanentBlessings;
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
    for (const tier of this.getUnlockedStagePassTiers(maxStageReached)) {
      const unlocked = this.isStagePassTierUnlocked(tier.tier);
      for (const m of tier.milestones) {
        if (maxStageReached < m.stageIndex) continue;
        if (!this.passFreeClaimed.has(m.stageIndex)) return true;
        if (unlocked && !this.passPremiumClaimed.has(m.stageIndex)) return true;
      }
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
