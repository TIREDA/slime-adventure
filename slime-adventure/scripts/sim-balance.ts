import { BattleEngine } from '../src/core/BattleEngine.ts';
import { StatKey } from '../src/core/GrowthSystem.ts';

/**
 * 无头自动数值压测脚本（Headless Balance Simulation）
 * 模拟一名认真玩游戏的玩家连续游玩 30 分钟：
 * - 自动循环升级 6 大金币属性（优先攻击/血量/攻速/暴击）
 * - 自动领取引导任务钻石
 * - 攒够 500 钻自动轮流 11 连抽（装备 -> 技能 -> 同伴）+ 一键强化 + 自动装备最强
 * - 遇到 Boss 卡关循环刷怪时，每 20 秒尝试重新挑战 Boss
 */
const engine = new BattleEngine(null);
const SIM_MINUTES = 30;
const DT = 0.2; // 200ms 步长快速模拟
const TOTAL_STEPS = Math.floor((SIM_MINUTES * 60) / DT);
const poolOrder = ['equip', 'skill', 'companion'] as const;
let poolCursor = 0;
let totalStatUpgrades = 0;
engine.events.on('statUpgraded', ({ levelsGained }) => {
  totalStatUpgrades += levelsGained;
});

console.log('=== 史莱姆大冒险 · 30分钟严格难度自动数值压测 ===');
console.log('时间  | 关卡 | 攻击力   | 血量     | 钻石 | 金币     | 状态');
console.log('------------------------------------------------------------------');

for (let step = 1; step <= TOTAL_STEPS; step++) {
  engine.tick(DT);

  // 每 2 秒执行一次玩家养成决策
  if (step % 10 === 0) {
    // 1. 领任务钻
    engine.claimQuestReward();

    // 2. 自动买属性（攻、血、回血、攻速、暴率、暴伤均衡投入，模拟真实玩家连点 ×10 / ×1）
    const priority: StatKey[] = ['atk', 'hp', 'hpRegen', 'aspd', 'critRate', 'critDmg'];
    for (const key of priority) {
      if (!engine.upgradeStat(key, 10)) {
        engine.upgradeStat(key, 1);
      }
    }

    // 3. 攒够 500 钻自动 11 连抽 + 一键强化 + 穿最强装
    if (engine.gems >= 500) {
      const pool = poolOrder[poolCursor % poolOrder.length];
      poolCursor += 1;
      engine.pullGacha(pool, 11);
      engine.enhancePool(pool);
      engine.autoEquipBestGear();
    }
  }

  // 每 25 秒若在循环刷怪，尝试重新挑战 Boss
  if (step % 125 === 0 && engine.isLooping) {
    engine.challengeBoss();
  }

  // 每 5 分钟输出一次进度快照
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
  `压测结束：30分钟到达关卡 ${end.stageLabel}（最高 ${end.maxStageReached} 关），有效升级 ${totalStatUpgrades} 级，ATK=${end.stats.atk.format()}，HP=${end.stats.maxHp.format()}，暴击率=${(end.stats.critRate * 100).toFixed(1)}%，已解锁技能=${engine.collection.equippedSkills.length}，同伴=${engine.collection.equippedCompanions.length}`
);
