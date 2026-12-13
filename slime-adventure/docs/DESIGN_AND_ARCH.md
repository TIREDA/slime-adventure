# 《史莱姆大冒险》技术架构、数值与表现层接口约定

> 本文档与当前代码库同步，记录核心分层架构、数值公式、存档协议，以及页面、动效与美术素材的接入方式。

---

## 一、系统分层架构（Headless Core 优先）

采用严格单向数据流的 **4 层解耦架构**（核心层可脱离界面运行，表现层由 Codex 统一设计和维护）：

```text
src/
├── core/                      # 【主工程核心 · 纯 TS】零 DOM / 零 PixiJS 依赖，可直接跑在 Node 或微信小游戏
│   ├── BigNumber.ts           # 尾数+指数大数运算，支持 K/M/B/T/AA/AB... 格式化
│   ├── EventBus.ts            # 强类型事件总线（Core -> Render / Audio / UI 表现钩子）
│   ├── GrowthSystem.ts        # 6 大金币属性成长（斜率 1.055~1.08，暴击率 Lv.200 满 100%）与 O(1) 等比求和
│   ├── CollectionSystem.ts    # 三池抽卡、Lv.1~10 概率成长、双加成汇总、5合1一键强化
│   ├── QuestSystem.ts         # 单线无限递进引导任务链
│   ├── MetaProgressSystem.ts  # 史莱姆养成、资源副本进度与钥匙、三大祝福 Buff
│   ├── EndgameSystem.ts       # 7 槽遗物、5 槽特性洗练与羁绊、挖矿、科研树、村落（带乘区脏标记缓存）
│   ├── UnlockSystem.ts        # 新手前 30 分钟渐进解锁漏斗门控（单一数据源）
│   ├── ShopSystem.ts          # 商业化商城状态、限购/双倍/月卡/推关战令与 PaymentAdapter 抽象
│   ├── SummonSystem.ts        # 三池双层保底、Lv.5 心愿单、每日免费抽、召唤券抵扣与极速模式
│   ├── SaveProtocol.ts        # V1~V6 存档兼容解析、离线挂机收益（支持 8h/12h 特权上限）
│   ├── AffixSystem.ts         # 装备随机副词条 / 太古变异 / 传奇禁忌词条 / 评分与汇总（Phase 2）
│   └── BattleEngine.ts        # 固定步长战斗主模拟器、流派 BD 触发、随机奇遇、快照与命令入口
├── data/                      # 【主工程核心 · 纯数据配置层】调平衡与扩图鉴只需改这里
│   ├── stages.ts              # 4 大主题与指数级关卡成长公式
│   ├── catalog.ts             # 7 阶品质、武器/防具、技能、同伴、卡池权重
│   ├── slimes.ts              # 史莱姆军团定义
│   ├── dungeons.ts            # 资源副本与三大祝福配置
│   └── shop.ts                # 商业化商品目录、5 种奖励原语与推关战令 10 档里程碑
├── render/                    # 【战斗舞台渲染层】
│   ├── StageCanvas.ts         # 战斗舞台与实体渲染（消费 BattleEngine 状态与 EventBus）
│   ├── VfxHelpers.ts          # 飘字/粒子/金币对象池
│   └── VfxTextures.ts         # 特效纹理工厂
├── audio/                     # 【音频层】
│   └── SoundFX.ts             # Web Audio 合成音效与 BGM，遵循 Codex 原创素材约定
└── ui/                        # 【React 交互界面层】
    ├── GameIcons.tsx          # 占位矢量徽章
    ├── CollectionPanels.tsx   # 装备/技能/同伴与三池召唤验证壳（概率表/心愿单/保底/免费抽）
    ├── MetaPanels.tsx         # 史莱姆、副本与结算面板
    ├── EndgamePanels.tsx      # 遗物、特性洗练、挖矿、科研、村落面板
    └── ShopModal.tsx          # 商业化商城与推关战令极简验证壳（含模拟支付确认）
```

---

## 二、核心数值体系（严格难度基准）

### 2.1 关卡怪物与金币公式（`src/data/stages.ts`）
设全局关卡序号为 $S$（`1-1` 为 $S=1$）：
- **小怪血量**：$45 \times 1.34^{(S-1)}$
- **小怪攻击**：$8 \times 1.30^{(S-1)}$
- **Boss 血量**：小怪血量 $\times 18$（20 秒限时）
- **Boss 攻击**：小怪攻击 $\times 3.2$
- **小怪金币**：$7 \times 1.21^{(S-1)}$

### 2.2 最终战力乘区汇总
$$\text{FinalATK} = \text{BaseATK} \times M_{\text{武器装备}} \times M_{\text{全图鉴持有}} \times M_{\text{史莱姆持有}} \times M_{\text{祝福}} \times M_{\text{遗物/特性/科研}}$$

- **开局初始资源**：200 钻石、10 经验水晶、0 叉子、50 特性点、0 蓝矿石，仅解锁 1 个普通技能（史莱姆连击）+ 1 只普通同伴（雷鸣小鸡）。
- **30 分钟无头自动压测基准**（`scripts/sim-balance.ts`）：
  - `5 min`：推进至 `1-8 ~ 1-9`（完成首次 11 连抽）
  - `10 min`：进入第 2 大关 `2-5 ~ 2-8`（切换熔岩新怪与氛围）
  - `20~30 min`：在 `2-10 ~ 3-3` 形成中后期策略卡点，需结合副本、遗物、挖矿科研与祝福破局。

### 2.3 三大遗物流派实战机制（BD）
1. **硬币流**（硬币槽遗物）：每 4 次普攻额外抛射 3 枚高伤追踪黄金炮弹（`1.35× ATK`）。
2. **同伴闪电流**（小鸡雕像 / 天使之羽）：同伴每累计攻击 3 次，额外劈下一道连锁天雷（`1.85× ATK`）。
3. **奥术回响流**（史莱姆面具 / 巨龙雕像）：释放主动技能时 35% 概率瞬间返还 40% 冷却并触发星芒震荡波。

---

## 三、页面、动效与素材接入约定

> Codex 重做前端页面、动画或替换素材时，**只需对接以下 3 类接口与素材目录约定，无需改动 `src/core/` 与 `src/data/`**。

### 3.1 只读状态与命令接口（UI ↔ Engine）
- **状态读取**：定时或事件驱动调用 `engine.getSnapshot(): BattleSnapshot`，获取关卡（`stageIndex / maxStageReached / stageLabel`）、资源（`gold / gems / crystals / forks`）、属性与等级（`stats / statLevels / bonuses`）、技能冷却、任务、离线奖励与 Boss 状态。
- **解锁门控查询**：统一调用 `isFeatureUnlocked(featureId, snapshot.maxStageReached)`（[UnlockSystem.ts](../src/core/UnlockSystem.ts)），确保任意新 UI 都遵守新手渐进解锁漏斗。
- **玩家操作命令**：全部走 `BattleEngine` 公开方法（`upgradeStat`、`pullGachaDetailed`、`pullDailyFreeGacha`、`setSummonWishlist`、`toggleSummonFastMode`、`enhancePool`、`autoEquipBestGear`、`checkoutShopProduct`、`claimMonthlyCardDaily`、`claimStagePassMilestone`、`simulateNextDay`、`startDungeon`、`sweepDungeon`、`unlockOrEquipSlime`、`unlockOrUpgradeRelic`、`rerollTraits` 等），禁止在 UI 层直接改写内部数值。

### 3.2 表现层事件钩子（`engine.events.on(...)`）
渲染层、动效层与音效层通过 `EventBus` 订阅以下事件触发视觉/听觉反馈：
- 战斗打击：`heroAttacked`、`companionAttacked`、`damageDealt`、`monsterAttacked`、`monsterKilled`、`heroDamaged`
- 技能与流派：`skillCast`、`slimeUltimate`、`relicProc`（`coin_volley / companion_lightning / skill_echo`）、`randomEncounter`
- 进程与解锁：`bossWarning`、`stageCleared`、`bossFailed`、`statUpgraded`、`featureUnlocked`
- 召唤演出：`summonCompleted`（携带 `SummonBatchSummary`：`items / highestRarity / animationTier / hasFakeout / usedTickets / spentGems / isFreePull`）

### 3.3 舞台坐标与素材目录约定（参考基准）

所有游戏素材均由 Codex 原创生成。新增或替换时同步更新[素材来源与验收记录](./ASSET_ORIGIN.md)。
- **逻辑战斗坐标**：画布基准 `540 × 460`，主角站位 `HERO_X = 108`、地面 `GROUND_Y = 305`、索敌右边界 `ATTACK_RANGE_MAX_X = 485`（重做舞台时按比例缩放即可）。
- **素材目录（`public/assets/`）**：
  - 角色/怪物/背景：`hero-slime.png`、`boss-*.png`、`monster-*.png`、`comp-*.png`、`bg-*.webp`、`fg-*.png`
  - 图标目录为 `public/assets/icons/`。使用 `stat-<key>.png`、`skill-<id>.png`、`equip-<id>.png`、`comp-<id>.png`、`nav-<入口>.png`、`hud-<入口>.png`、`slime-<id>.png` 和 `dungeon-<id>.png`。已有同伴优先使用 `spriteAsset`。战斗按钮使用 96 × 96 透明 PNG，其他新增图标使用 128 × 128 透明 PNG，保留轮廓与高光，缩至 32 像素时仍应能分辨。
  - 项目内原有 `scripts/process-*.mjs` 与 `scripts/slice-*.mjs` 保留作为可选切图工具，不再作为主工程强制前置流程。

---

## 四、存档版本与微信小游戏迁移指南

- **本地持久化**：`localStorage` 键名 `slime_adventure_save_v1`，当前数据结构为 **`SaveDataV6`**（在 V5 基础上新增进阶 6 项等级、装备副词条/太古/重铸石、特性双预设与保底计数，100% 向下无损兼容 `V1 ~ V5`），支持顶部「设置 → 存档导入/导出」Base64 跨设备迁移。
- **微信小游戏迁移**：`src/core/` 与 `src/data/` 不依赖浏览器 DOM 与 PixiJS，可直接整体拷贝至 Cocos Creator 或微信小游戏工程，仅需替换 UI 层为小游戏节点树与 `wx.setStorageSync` 即可完成多端上线。
