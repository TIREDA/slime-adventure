# 史莱姆大冒险（Slime Adventure · Idle RPG）

一款基于 **TypeScript + PixiJS v8 (WebGL) + React** 打造的 2.5D 竖屏放置 RPG，采用**核心逻辑与渲染完全解耦**的架构（纯 TypeScript 核心层可独立运行与测试）。

**当前进度**　Phase 1、Phase 2 已完成。当前图鉴共 92 件，存档版本为 V6。开发顺序和设计约束以[总控路线图](./docs/ROADMAP_AND_CONSTRAINTS.md)为准。

## 快速开始

```bash
# 安装依赖
npm install

# 启动本地开发服务（默认 http://localhost:5173）
npm run dev

# 运行单元测试
npm test

# 类型检查与生产打包
npm run build

# 无头数值压测，包含 30 分钟零氪与微氪对比、60 分钟零氪长线模拟
npx esbuild scripts/sim-balance.ts --bundle --platform=node --format=esm --outfile=scripts/.sim-out.mjs
node scripts/.sim-out.mjs

# 批量复测，两个参数依次为样本数、起始种子
node scripts/.sim-out.mjs 100 61
```

## 当前功能（截至 Phase 2）

- **自动战斗与解锁**　每关 5 波小怪后进入 20 秒限时 Boss 战，失败后自动刷金。系统随主线进度逐步开放。
- **金币成长**　基础 6 项为攻击、生命、回血、攻速、暴击率和暴击伤害。通关 2-10 后开放双重射击、技能急速、同伴协同、Boss 破甲、精英嗅觉和连击余震。
- **三池召唤**　装备、技能、同伴卡池独立升级。支持概率公示、每日免费抽、召唤券优先抵扣、Lv.5 心愿单、100/300 抽双层保底和极速模式。
- **商城与战令**　支持商品购买流程和推关战令，默认通过 `MockPaymentAdapter` 模拟支付。
- **军团与遗物**　24 只史莱姆已录入，开放主战与两个助战位。14 件遗物分布在 7 个槽位，可搭配硬币、同伴闪电、奥术回响等流派。
- **特性洗练**　5 槽、D～SSS 七阶、五色羁绊，支持锁定、防误刷和 40/150 次双层保底。通关 3-10 或消耗 500 钻可解锁第二套预设。
- **冒险与资源**　首领讨伐、金币矿洞、村庄突袭、矮人王挑战共 4 个日常副本，通关后可扫荡。另有地下挖矿、8 项科研和 3 座村落建筑。
- **存档与离线收益**　V6 兼容 V1～V5，支持 Base64 存档码导入导出。离线收益默认上限 8 小时，特权可延长至 12 小时。

### 图鉴与 Phase 3 目标

| 类别 | 当前数量 | Phase 3 目标总数 | 当前机制 |
| :--- | ---: | ---: | :--- |
| 装备 | 56 | 112 | 28 把武器、28 件防具，支持随机副词条、太古变异、择优替换、重铸和萃取 |
| 技能 | 18 | 36 | 最多上阵 6 个，支持专属特性与元素共鸣 |
| 同伴 | 18 | 36 | 最多上阵 5 只，支持性格与种族羁绊 |
| **合计** | **92** | **184** | 不含史莱姆与遗物 |

### Phase 3 首批 · 史莱姆军团

- 通关 1-5、1-10、5-10、8-10 自动获得对应成员，挖矿第 15、40 层和 4-10 进阶战令也可获得成员。村庄突袭、首领讨伐每次胜利或扫荡各给对应碎片 1 枚，5 枚自动合成。旧存档沿用 V6，按关卡、矿层和已领取战令记录补发。
- 通关 1-10、3-10 后选中槽位，点击成员卡的助战按钮。每位助战每 12 秒按自身大招的 70% 伤害出手。助战转主战时两者互换。每 20 级随水晶升级自动突破，持有攻击加 10 个百分点，最多 5 次。
- 当前可获得 16 只。签到、活动、后续礼包和神话碎片来源待接入，收集 18 只的奖励已配置，暂不可达。新增头像使用矢量造型和徽记，部分大招共用范围伤害逻辑。
- 首轮双轨压测使用种子 61～160，双方按解锁进度安排毒液、岩石助战。30 分钟微氪平均领先 3.83 关，74/100 组达到 3～6 关目标。

Phase 3 后续计划扩充至 21 件遗物，加入遗物进化、6 个日常副本（含现有 4 个）、千层魔塔、4 周循环活动及 14 天主题活动。

## 二次开发 / 魔改数值速查表

| 你想调整什么 | 修改文件 |
| :--- | :--- |
| 关卡怪物血量/攻击/金币膨胀曲线 | `src/data/stages.ts` |
| 基础及进阶共 12 项成长与升级费用 | `src/core/GrowthSystem.ts` |
| 武器/防具/技能/同伴数值与 10 级卡池概率 | `src/data/catalog.ts` |
| 装备词条、太古概率与重铸消耗 | `src/core/AffixSystem.ts` |
| 召唤保底、心愿单与免费抽 | `src/core/SummonSystem.ts` |
| 商城商品与支付适配 | `src/data/shop.ts` & `src/core/ShopSystem.ts` |
| 关卡解锁与存档迁移 | `src/core/UnlockSystem.ts` & `src/core/SaveProtocol.ts` |
| 24 只史莱姆属性、解锁费用与专属大招 | `src/data/slimes.ts` |
| 四大副本限时、钥匙数与三大祝福倍率 | `src/data/dungeons.ts` |
| 遗物、特性洗练、挖矿掉落、科研与村落产出 | `src/core/EndgameSystem.ts` |
| 战斗主循环、索敌射程、流派触发与随机奇遇 | `src/core/BattleEngine.ts` |
| 舞台比例、角色体型、Bloom 泛光与技能特效 | `src/render/StageCanvas.ts` & `src/render/VfxTextures.ts` |
| 奶油果冻可爱风主题配色与界面布局 | `src/styles.css` & `src/App.tsx` |
| Web Audio 打击音效与奇幻循环 BGM | `src/audio/SoundFX.ts` |

## 文档索引（含后续规划）
- **总控约束宪法与 3 期开发路线图（先读此篇）**：[docs/ROADMAP_AND_CONSTRAINTS.md](./docs/ROADMAP_AND_CONSTRAINTS.md)
- 架构、数值与视觉规范：[docs/DESIGN_AND_ARCH.md](./docs/DESIGN_AND_ARCH.md)
- 能力成长斜率重构与进阶 6 项扩展方案：[docs/GROWTH_SYSTEM_PLAN.md](./docs/GROWTH_SYSTEM_PLAN.md)
- 商业化商城（方案 A）与难度守恒方案：[docs/MONETIZATION_AND_SHOP_PLAN.md](./docs/MONETIZATION_AND_SHOP_PLAN.md)
- 统一 7 阶品质与史莱姆军团（24 只）/ 遗物 / 特性洗练方案：[docs/LEGION_RELIC_TRAIT_PLAN.md](./docs/LEGION_RELIC_TRAIT_PLAN.md)
- 高随机装备（112 件）/ 技能（36 个·含专属特性）/ 同伴（36 只）核心抽卡设计方案：[docs/GEAR_SKILL_COMPANION_PLAN.md](./docs/GEAR_SKILL_COMPANION_PLAN.md)
- 冒险副本（6 日常 + 千层魔塔）与周期性活动（4 周循环 + 14 天主题）方案：[docs/ADVENTURE_AND_EVENTS_PLAN.md](./docs/ADVENTURE_AND_EVENTS_PLAN.md)
- 召唤页面与极稀有电影级演出（红/彩特写 & 伪装反转）方案：[docs/SUMMON_UX_AND_ANIMATION_PLAN.md](./docs/SUMMON_UX_AND_ANIMATION_PLAN.md)
