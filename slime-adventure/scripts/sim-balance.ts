import { BattleEngine } from '../src/core/BattleEngine.ts';
import { ADVANCED_STAT_KEYS, StatKey } from '../src/core/GrowthSystem.ts';
import { STAGE_PASS_MILESTONES } from '../src/data/shop.ts';

/**
 * 无头自动数值压测脚本（Headless Balance Simulation）
 * 双轨对比：
 * 1. 0 氪路线：纯免费推关、做任务、买属性、抽卡
 * 2. 微氪路线：在到达 1-5 后模拟购入「首充 ¥6 + 月卡 ¥30 + 推关战令 ¥30」，验收微氪领先幅度守在 3 ~ 6 关
 */
function runSimulation(mode: 'f2p' | 'light_spender', SIM_MINUTES = 30) {
  const engine = new BattleEngine(null);
  const DT = 0.2;
  const TOTAL_STEPS = Math.floor((SIM_MINUTES * 60) / DT);
  const poolOrder = ['equip', 'skill', 'companion'] as const;
  let poolCursor = 0;
  let totalStatUpgrades = 0;
  let shopBought = false;

  engine.events.on('statUpgraded', ({ levelsGained }) => {
    totalStatUpgrades += levelsGained;
  });

  console.log(`\n=== ${mode === 'f2p' ? '0 氪路线' : '微氪路线（首充+月卡+战令）'} · ${SIM_MINUTES}分钟自动压测 ===`);
  console.log('时间  | 关卡 | 攻击力   | 血量     | 钻石 | 金币     | 状态');
  console.log('------------------------------------------------------------------');

  for (let step = 1; step <= TOTAL_STEPS; step++) {
    engine.tick(DT);

    if (step % 10 === 0) {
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

      // 自动买属性（模拟玩家连点 ×10 / ×1）
      const priority: StatKey[] = ['atk', 'hp', 'hpRegen', 'aspd', 'critRate', 'critDmg'];
      for (const key of priority) {
        if (!engine.upgradeStat(key, 10)) {
          engine.upgradeStat(key, 1);
        }
      }

      // 通关 2-10 后自动购买进阶 6 项，并用特性点洗练 + 重铸石重铸装备\r\n      if (engine.maxStageReached >= 21) {\r\n        for (const key of ADVANCED_STAT_KEYS) engine.upgradeStat(key, 1);\r\n        if (engine.endgame.traitPoints >= 30) engine.rerollTraits(false);\r\n      }\r\n\r\n      // 攒够 500 钻自动 11 连抽 + 一键强化 + 穿最强装
      if (engine.gems >= 500) {
        const pool = poolOrder[poolCursor % poolOrder.length];
        poolCursor += 1;
        engine.pullGacha(pool, 11);
        engine.enhancePool(pool);
        engine.autoEquipBestGear();
      }
    }

    if (step % 125 === 0 && engine.isLooping) {
      engine.challengeBoss();
    }

    if (step % ((5 * 60) / DT) === 0) {
      const mins = Math.round((step * DT) / 60);
      const snap = engine.getSnapshot();
      console.log(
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
  console.log('------------------------------------------------------------------');
  console.log(
    `压测结束：${SIM_MINUTES}分钟到达 ${end.stageLabel}（第 ${end.maxStageReached} 关），有效升级 ${totalStatUpgrades} 级，ATK=${end.stats.atk.format()}，HP=${end.stats.maxHp.format()}，暴击率=${(
      end.stats.critRate * 100
    ).toFixed(1)}%`
  );
  return end;
}

const f2p = runSimulation('f2p');
const spender = runSimulation('light_spender');
const deltaStages = spender.maxStageReached - f2p.maxStageReached;
console.log(
  `\n>>> 双轨难度守恒结论：0氪 ${f2p.stageLabel} vs 微氪 ${spender.stageLabel}，微氪领先 ${deltaStages} 关（目标区间 3 ~ 6 关）`
);

// Phase 2：60 分钟长线压测（验证进阶 6 项解锁后第 3~5 大关平滑，无数值崩盘）
const long = runSimulation('f2p', 60);
console.log(`>>> 60 分钟 0 氪长线：到达 ${long.stageLabel}（第 ${long.maxStageReached} 关）`);
