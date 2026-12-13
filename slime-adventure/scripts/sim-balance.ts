import { BattleEngine } from '../src/core/BattleEngine.ts';
import { ADVANCED_STAT_KEYS, StatKey } from '../src/core/GrowthSystem.ts';
import { STAGE_PASS_MILESTONES } from '../src/data/shop.ts';

/**
 * 无头自动数值压测脚本（Headless Balance Simulation）
 * 双轨对比：
 * 1. 0 氪路线：纯免费推关、做任务、买属性、抽卡
 * 2. 微氪路线：在到达 1-5 后模拟购入「首充 ¥6 + 月卡 ¥30 + 推关战令 ¥30」，验收微氪领先幅度守在 3 ~ 6 关
 */
// 配对样本使用相同的初始种子。抽卡与洗练各自独立，避免战斗帧数决定养成结果。
function randomStream(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), seed | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function withRandom<T>(random: () => number, run: () => T): T {
  const original = Math.random;
  try {
    Math.random = random;
    return run();
  } finally {
    Math.random = original;
  }
}

const runs = Number(process.argv[2] ?? 1);
const firstSeed = Number(process.argv[3] ?? 1);
if (!Number.isSafeInteger(runs) || runs < 1 || !Number.isSafeInteger(firstSeed)) {
  throw new Error('请传入正整数样本数和整数起始种子');
}
const log = runs === 1 ? console.log : () => {};

function runSimulation(mode: 'f2p' | 'light_spender', seed: number, SIM_MINUTES = 30) {
  const engine = new BattleEngine(null);
  const traits = randomStream(seed ^ 0x1234abcd);
  const draw = randomStream(seed ^ 0x9e3779b9);
  const DT = 0.1; // 与 BattleEngine.tick 的单帧时间上限一致
  const TOTAL_STEPS = Math.floor((SIM_MINUTES * 60) / DT);
  const poolOrder = ['equip', 'skill', 'companion'] as const;
  let poolCursor = 0;
  let totalStatUpgrades = 0;
  let shopBought = false;

  engine.events.on('statUpgraded', ({ levelsGained }) => {
    totalStatUpgrades += levelsGained;
  });

  log(`\n=== ${mode === 'f2p' ? '0 氪路线' : '微氪路线（首充+月卡+战令）'} · ${SIM_MINUTES}分钟自动压测 ===`);
  log('时间  | 关卡 | 攻击力   | 血量     | 钻石 | 金币     | 状态');
  log('------------------------------------------------------------------');

  for (let step = 1; step <= TOTAL_STEPS; step++) {
    engine.tick(DT);

    if (step % (2 / DT) === 0) {
      // 到达 1-5 解锁商城后，微氪路线购入首充 + 月卡 + 推关战令并领当日月卡
      if (mode === 'light_spender' && !shopBought && engine.maxStageReached >= 5) {
        shopBought = true;
        engine.fulfillShopPurchase('first_charge_flame');
        engine.fulfillShopPurchase('monthly_card_30d');
        engine.fulfillShopPurchase('stage_pass_premium');
        engine.claimMonthlyCardDaily();
      }

      // 自动领任务钻 & 推关战令已达档位
      engine.claimQuestReward();
      for (const m of STAGE_PASS_MILESTONES) {
        if (engine.maxStageReached >= m.stageIndex) {
          engine.claimStagePassMilestone(m.stageIndex, 'free');
          if (engine.shop.passPremiumUnlocked) {
            engine.claimStagePassMilestone(m.stageIndex, 'premium');
          }
        }
      }

      if (engine.canAssist(0) && !engine.meta.assists[0]) engine.setAssist(0, 'venom');
      if (engine.canAssist(1) && !engine.meta.assists[1]) engine.setAssist(1, 'stone');

      // 自动买属性（模拟玩家连点 ×10 / ×1）
      const priority: StatKey[] = ['atk', 'hp', 'hpRegen', 'aspd', 'critRate', 'critDmg'];
      for (const key of priority) {
        if (!engine.upgradeStat(key, 10)) {
          engine.upgradeStat(key, 1);
        }
      }

      // 通关 2-10 后自动购买进阶 6 项，并用特性点洗练
      if (engine.maxStageReached >= 21) {
        for (const key of ADVANCED_STAT_KEYS) engine.upgradeStat(key, 1);
        if (engine.endgame.traitPoints >= 30) withRandom(traits, () => engine.rerollTraits(false));
      }

      // 攒够 500 钻自动 11 连抽 + 一键强化 + 穿最强装
      if (engine.maxStageReached >= 3 && engine.gems >= 500) {
        const pool = poolOrder[poolCursor % poolOrder.length];
        poolCursor += 1;
        withRandom(draw, () => engine.pullGacha(pool, 11));
        engine.enhancePool(pool);
        engine.autoEquipBestGear();
      }
    }

    if (step % (25 / DT) === 0 && engine.isLooping) {
      engine.challengeBoss();
    }

    if (step % ((5 * 60) / DT) === 0) {
      const mins = Math.round((step * DT) / 60);
      const snap = engine.getSnapshot();
      log(
        `${String(mins).padStart(2, ' ')}min | ${snap.stageLabel.padEnd(4, ' ')} | ${snap.stats.atk
          .format()
          .padEnd(8, ' ')} | ${snap.stats.maxHp.format().padEnd(8, ' ')} | ${String(snap.gems).padEnd(
          4,
          ' '
        )} | ${snap.gold.format().padEnd(8, ' ')} | ${snap.isLooping ? '卡点刷钱中' : '正常推进'}`
      );
    }
  }

  const end = engine.getSnapshot();
  log('------------------------------------------------------------------');
  log(
    `压测结束：${SIM_MINUTES}分钟到达 ${end.stageLabel}（第 ${end.maxStageReached} 关），有效升级 ${totalStatUpgrades} 级，ATK=${end.stats.atk.format()}，HP=${end.stats.maxHp.format()}，暴击率=${(
      end.stats.critRate * 100
    ).toFixed(1)}%`
  );
  return end;
}

let hits = 0;
let total = 0;
for (let i = 0; i < runs; i++) {
  const seed = firstSeed + i;
  const free = withRandom(randomStream(seed), () => runSimulation('f2p', seed));
  const paid = withRandom(randomStream(seed), () => runSimulation('light_spender', seed));
  const long = withRandom(randomStream(seed), () => runSimulation('f2p', seed, 60));
  const gap = paid.maxStageReached - free.maxStageReached;
  if (gap >= 3 && gap <= 6) hits++;
  total += gap;
  console.log(`种子 ${seed} | 30 分钟 零氪 ${free.stageLabel} 微氪 ${paid.stageLabel} 差 ${gap} | 60 分钟 零氪 ${long.stageLabel}`);
}
console.log(`微氪平均领先 ${(total / runs).toFixed(2)} 关，目标 3～6 关，达标 ${hits}/${runs}`);
