# 史莱姆大冒险（Slime Adventure · Idle RPG）

一款基于 **TypeScript + PixiJS v8 (WebGL) + React** 打造的 2.5D 竖屏放置 RPG，采用**核心逻辑与渲染完全解耦**的架构（纯 TypeScript 核心层可独立运行与测试）。

**当前进度**　Phase 1 ～ Phase 5 功能开发已完成，素材仍在补齐和验收中。图鉴共 184 件（112 件装备、36 个技能、36 只同伴），另有 24 只史莱姆、21 件遗物。存档版本为 V6。开发顺序和设计约束以[总控路线图](./docs/ROADMAP_AND_CONSTRAINTS.md)为准。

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

## 当前功能（截至 Phase 5）

- **自动战斗与解锁**　每关 5 波小怪后进入 20 秒限时 Boss 战，失败后自动刷金。系统随主线进度逐步开放。
- **金币成长**　基础 6 项为攻击、生命、回血、攻速、暴击率和暴击伤害。通关 2-10 后开放双重射击、技能急速、同伴协同、Boss 破甲、精英嗅觉和连击余震。
- **三池召唤与分级演出**　装备、技能、同伴卡池独立升级。支持概率公示、每日免费抽、召唤券优先抵扣、Lv.5 心愿单、100/300 抽双层保底、极速模式，以及分级召唤光柱/太古 Fake-out 演出、音效与欧皇战报卡。
- **商城与战令**　支持首充/特权/月卡/钻石/幽灵船长与绯红女武神礼包及推关战令，默认通过 `MockPaymentAdapter` 模拟支付，并已提供 `HttpPaymentAdapter` 对接标准后端下单/验单。
- **军团与遗物**　24 只史莱姆全部可获取，开放主战与两个助战位及每 20 级自动突破。21 件遗物分布于 7 个槽位，支持红阶进化与多流派 BD。
- **特性洗练**　5 槽、D～SSS 七阶、五色羁绊，支持锁定、防误刷和 40/150 次双层保底。通关 3-10 或消耗 500 钻可解锁第二套预设。
- **冒险与周期活动**　6 个日常副本（含首领/金币/村庄/矮人王/符文/萌宠）、千层无尽魔塔、地下挖矿、8 项科研与 3 座村落建筑；内置 4 周循环活动与 4 套 14 天主题玩法（星界大富翁、深海翻牌寻宝、愤怒哥布林节、龙族庆典）。
- **舞台渲染与音效**　8 套武器弹道模板渲染、36 技能元素特效、24 只史莱姆大招演出与 Web Audio 舞台/遗物音效。
- **存档与离线收益**　V6 兼容 V1～V5，支持 Base64 存档码导入导出。离线收益默认上限 8 小时，特权可延长至 12 小时。

### 图鉴规模（184 件完备）

| 类别 | 当前数量 | Phase 3 目标总数 | 当前机制 |
| :--- | ---: | ---: | :--- |
| 装备 | 112 | 112 | 56 把武器、56 件防具，支持随机副词条、太古变异、择优替换、重铸、萃取与 4 大流派 2 件套 |
| 技能 | 36 | 36 | 最多上阵 6 个，支持专属特性、元素特效与元素共鸣连携 |
| 同伴 | 36 | 36 | 最多上阵 5 只，支持性格、种族羁绊与 3 阶进化/合体奥义 |
| **合计** | **184** | **184** | 不含 24 只史莱姆与 21 件遗物 |

### 最新压测基线

- **单元测试**：`npm test` 12 个测试文件、70 项用例全过；`tsc && vite build` 零错误。
- **无头数值压测（`scripts/sim-balance.ts`）**：种子 1 零氪 30 分钟推至 `4-1`、60 分钟推至 `4-5`，微氪 30 分钟推至 `4-4`（领先 3 关）；20 组（种子 61～80）复测中微氪平均领先 3.60 关，守住 3～6 关目标区间。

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
- 游戏美术素材：[补图计划与验收清单](./docs/ASSET_PLAN.md) · [来源与验收记录](./docs/ASSET_ORIGIN.md) · [原创图标目录与原始图集](./docs/ASSET_CATALOG.md)
- **总控约束宪法与 3 期开发路线图（先读此篇）**：[docs/ROADMAP_AND_CONSTRAINTS.md](./docs/ROADMAP_AND_CONSTRAINTS.md)
- 架构、数值与视觉规范：[docs/DESIGN_AND_ARCH.md](./docs/DESIGN_AND_ARCH.md)
- 能力成长斜率重构与进阶 6 项扩展方案：[docs/GROWTH_SYSTEM_PLAN.md](./docs/GROWTH_SYSTEM_PLAN.md)
- 商业化商城（方案 A）与难度守恒方案：[docs/MONETIZATION_AND_SHOP_PLAN.md](./docs/MONETIZATION_AND_SHOP_PLAN.md)
- 统一 7 阶品质与史莱姆军团（24 只）/ 遗物 / 特性洗练方案：[docs/LEGION_RELIC_TRAIT_PLAN.md](./docs/LEGION_RELIC_TRAIT_PLAN.md)
- 高随机装备（112 件）/ 技能（36 个·含专属特性）/ 同伴（36 只）核心抽卡设计方案：[docs/GEAR_SKILL_COMPANION_PLAN.md](./docs/GEAR_SKILL_COMPANION_PLAN.md)
- 冒险副本（6 日常 + 千层魔塔）与周期性活动（4 周循环 + 14 天主题）方案：[docs/ADVENTURE_AND_EVENTS_PLAN.md](./docs/ADVENTURE_AND_EVENTS_PLAN.md)
- 召唤页面与极稀有电影级演出（红/彩特写 & 伪装反转）方案：[docs/SUMMON_UX_AND_ANIMATION_PLAN.md](./docs/SUMMON_UX_AND_ANIMATION_PLAN.md)
