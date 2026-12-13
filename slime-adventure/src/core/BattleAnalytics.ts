import { BigNumber } from './BigNumber';

export type DamageBucket = 'hero' | 'skill' | 'companion' | 'slime_ult' | 'relic';

export interface DamageBucketBreakdown {
  bucket: DamageBucket;
  label: string;
  total: BigNumber;
  dps: BigNumber;
  share: number; // 0 ~ 1
}

export interface DamageWindowReport {
  durationSec: number;
  totalDamage: BigNumber;
  dps: BigNumber;
  buckets: DamageBucketBreakdown[];
}

export interface MultiplierDiagnosticItem {
  id: 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6';
  name: string;
  valueText: string;
  score: number; // 相对进展分，越低表示越偏向短板
  targetTab: 'stats' | 'equip' | 'slimes' | 'dungeons';
  tip: string;
}

export interface BattleAnalyticsSnapshot {
  rolling: DamageWindowReport;
  boss: (DamageWindowReport & { bossName: string; active: boolean }) | null;
  peakBossDps: BigNumber;
}

export interface MultiplierDiagnosisInput {
  m1_baseAtk: BigNumber;
  m2_equipAndCatalog: number;
  m3_slimeLegion: number;
  m4_endgameBuild: number;
  m5_bossMult: number;
  m6_tempBuff: number;
  maxStageReached: number;
}

const BUCKET_ORDER: DamageBucket[] = ['hero', 'skill', 'companion', 'slime_ult', 'relic'];

const BUCKET_LABELS: Record<DamageBucket, string> = {
  hero: '主角普攻',
  skill: '主动技能',
  companion: '同伴输出',
  slime_ult: '史莱姆大招',
  relic: '遗物/连携',
};

const WINDOW_SECONDS = 30;

function createEmptyTotals(): Record<DamageBucket, BigNumber> {
  return {
    hero: BigNumber.ZERO,
    skill: BigNumber.ZERO,
    companion: BigNumber.ZERO,
    slime_ult: BigNumber.ZERO,
    relic: BigNumber.ZERO,
  };
}

function buildReport(totals: Record<DamageBucket, BigNumber>, durationSec: number): DamageWindowReport {
  let grandTotal = BigNumber.ZERO;
  for (const key of BUCKET_ORDER) {
    grandTotal = grandTotal.add(totals[key]);
  }
  const safeDuration = Math.max(1, durationSec);
  const totalNum = grandTotal.toNumber();
  const buckets: DamageBucketBreakdown[] = BUCKET_ORDER.map((bucket) => {
    const val = totals[bucket];
    let share = 0;
    if (grandTotal.gt(0)) {
      if (Number.isFinite(totalNum) && totalNum > 0) {
        share = Math.max(0, Math.min(1, val.toNumber() / totalNum));
      } else {
        // 超大数按指数差估算占比，避免转 Number 溢出
        const vJson = val.toJSON();
        const tJson = grandTotal.toJSON();
        const expDiff = vJson.e - tJson.e;
        share = expDiff < -12 ? 0 : Math.max(0, Math.min(1, (vJson.m / tJson.m) * Math.pow(10, expDiff)));
      }
    }
    return {
      bucket,
      label: BUCKET_LABELS[bucket],
      total: val,
      dps: val.div(safeDuration).floor(),
      share,
    };
  });
  return {
    durationSec: Number(durationSec.toFixed(1)),
    totalDamage: grandTotal,
    dps: grandTotal.div(safeDuration).floor(),
    buckets,
  };
}

export class BattleAnalytics {
  private ring: Record<DamageBucket, BigNumber>[] = Array.from({ length: WINDOW_SECONDS }, () => createEmptyTotals());
  private ringIndex = 0;
  private secondCarry = 0;
  private elapsedSec = 0;

  private bossActive = false;
  private bossName = '';
  private bossDurationSec = 0;
  private bossTotals: Record<DamageBucket, BigNumber> = createEmptyTotals();
  private hasBossRecord = false;
  private peakBossDps: BigNumber = BigNumber.ZERO;

  public reset(): void {
    this.ring = Array.from({ length: WINDOW_SECONDS }, () => createEmptyTotals());
    this.ringIndex = 0;
    this.secondCarry = 0;
    this.elapsedSec = 0;
    this.bossActive = false;
    this.bossName = '';
    this.bossDurationSec = 0;
    this.bossTotals = createEmptyTotals();
    this.hasBossRecord = false;
    this.peakBossDps = BigNumber.ZERO;
  }

  public advance(dt: number): void {
    if (dt <= 0) return;
    this.elapsedSec = Math.min(WINDOW_SECONDS, this.elapsedSec + dt);
    this.secondCarry += dt;
    while (this.secondCarry >= 1) {
      this.secondCarry -= 1;
      this.ringIndex = (this.ringIndex + 1) % WINDOW_SECONDS;
      this.ring[this.ringIndex] = createEmptyTotals();
    }
    if (this.bossActive) {
      this.bossDurationSec += dt;
    }
  }

  public startBossFight(bossName: string): void {
    this.bossActive = true;
    this.hasBossRecord = true;
    this.bossName = bossName;
    this.bossDurationSec = 0;
    this.bossTotals = createEmptyTotals();
  }

  public finishBossFight(): void {
    if (!this.bossActive) return;
    this.bossActive = false;
    const report = buildReport(this.bossTotals, Math.max(0.5, this.bossDurationSec));
    if (report.dps.gt(this.peakBossDps)) {
      this.peakBossDps = report.dps;
    }
  }

  public recordDamage(bucket: DamageBucket, amount: BigNumber): void {
    if (!amount.gt(0)) return;
    this.ring[this.ringIndex][bucket] = this.ring[this.ringIndex][bucket].add(amount);
    if (this.bossActive) {
      this.bossTotals[bucket] = this.bossTotals[bucket].add(amount);
      const liveDps = buildReport(this.bossTotals, Math.max(1, this.bossDurationSec)).dps;
      if (liveDps.gt(this.peakBossDps)) {
        this.peakBossDps = liveDps;
      }
    }
  }

  public getSnapshot(): BattleAnalyticsSnapshot {
    const rollingTotals = createEmptyTotals();
    for (let i = 0; i < WINDOW_SECONDS; i++) {
      const slot = this.ring[i];
      for (const bucket of BUCKET_ORDER) {
        rollingTotals[bucket] = rollingTotals[bucket].add(slot[bucket]);
      }
    }
    const rollingDuration = Math.max(1, this.elapsedSec);
    return {
      rolling: buildReport(rollingTotals, rollingDuration),
      boss: this.hasBossRecord
        ? {
            ...buildReport(this.bossTotals, Math.max(1, this.bossDurationSec)),
            bossName: this.bossName,
            active: this.bossActive,
          }
        : null,
      peakBossDps: this.peakBossDps,
    };
  }
}

function fmtMult(v: number): string {
  if (v >= 1000) return `×${Math.round(v).toLocaleString()}`;
  if (v >= 10) return `×${v.toFixed(1)}`;
  return `×${v.toFixed(2)}`;
}

/**
 * 基于全局 6 大乘区输出可视化诊断与 1 条优先短板建议
 */
export function diagnoseMultipliers(input: MultiplierDiagnosisInput): {
  items: MultiplierDiagnosticItem[];
  weakest: MultiplierDiagnosticItem;
} {
  const stage = Math.max(1, input.maxStageReached);
  const items: MultiplierDiagnosticItem[] = [
    {
      id: 'm1',
      name: '1. 基础属性',
      valueText: input.m1_baseAtk.format(),
      score: Math.log10(Math.max(10, input.m1_baseAtk.toNumber() || 10)) / Math.max(1.5, 1.5 + stage * 0.14),
      targetTab: 'stats',
      tip: '优先用金币提升基础攻击与暴击成长，夯实底层乘数。',
    },
    {
      id: 'm2',
      name: '2. 装备与图鉴',
      valueText: fmtMult(input.m2_equipAndCatalog),
      score: Math.log2(Math.max(1.1, input.m2_equipAndCatalog)) / Math.max(1, 0.8 + stage * 0.12),
      targetTab: 'equip',
      tip: '抽卡并一键强化装备/技能/同伴，可同时叠加穿戴与全图鉴持有加成。',
    },
    {
      id: 'm3',
      name: '3. 史莱姆军团',
      valueText: fmtMult(input.m3_slimeLegion),
      score:
        stage < 5
          ? 99
          : Math.log2(Math.max(1.05, input.m3_slimeLegion)) / Math.max(0.6, 0.4 + (stage - 4) * 0.08),
      targetTab: 'slimes',
      tip: '升级并突破已有史莱姆（每 20 级突破），解锁更多军团持有与助战位。',
    },
    {
      id: 'm4',
      name: '4. 终局构筑',
      valueText: fmtMult(input.m4_endgameBuild),
      score:
        stage < 13
          ? 99
          : Math.log2(Math.max(1.05, input.m4_endgameBuild)) / Math.max(0.6, 0.5 + (stage - 12) * 0.09),
      targetTab: 'dungeons',
      tip: '升级遗物、推进蓝矿科研或洗练特性词条，可显著拉高终局乘区。',
    },
    {
      id: 'm5',
      name: '5. Boss 增伤',
      valueText: fmtMult(input.m5_bossMult),
      score:
        stage < 13
          ? 99
          : Math.log2(Math.max(1.05, input.m5_bossMult)) / Math.max(0.5, 0.35 + (stage - 12) * 0.06),
      targetTab: 'stats',
      tip: '遇到 Boss 超时时，补齐进阶「Boss 破甲」、魔典遗物或 Boss 增伤特性。',
    },
    {
      id: 'm6',
      name: '6. 局内祝福',
      valueText: fmtMult(input.m6_tempBuff),
      score: input.m6_tempBuff > 1.05 ? 2 : 0.2,
      targetTab: 'stats',
      tip: '点击舞台右侧的攻击/攻速/金币祝福，可立刻获得局内独立临时增幅。',
    },
  ];

  const eligible = items.filter((it) => it.score < 90);
  const weakest = eligible.reduce((min, cur) => (cur.score < min.score ? cur : min), eligible[0] ?? items[0]);
  return { items, weakest };
}
