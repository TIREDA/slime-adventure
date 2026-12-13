# 史莱姆大冒险（Slime Adventure · Idle RPG）

一款基于 **TypeScript + PixiJS v8 (WebGL) + React** 打造的 2.5D 竖屏放置 RPG，采用**核心逻辑与渲染完全解耦**的架构（纯 TS 核心层可无损迁移至微信小游戏 / Cocos Creator）。

## 快速开始

```bash
# 安装依赖
npm install

# 启动本地开发服务（默认 http://localhost:5173）
npm run dev

# 类型检查与生产打包
npm run build

# 运行 30 分钟无头自动数值压测（验证开荒难度与卡点节奏）
npx esbuild scripts/sim-balance.ts --bundle --platform=node --format=esm --outfile=scripts/.sim-out.mjs
node scripts/.sim-out.mjs
```

## 已实装全部 9 大核心系统

1. **横版自动战斗与动态关卡**：5 波小怪 → 20 秒限时 Boss、失败自动循环刷钱、4 大地图主题与昼夜氛围流转、怪物多体型/混编/闪光精英/黄金财宝怪、战场随机奇遇（狂热时刻/钻石空投/晴空天雷）。
2. **6 大金币属性成长**：攻击、生命、回血、攻速、暴击率、暴击伤害，无限大数引擎（`K/M/B/T/AA...`），2×3 无滚动游戏方卡、长按连点、`×1/×10/×100/MAX`。
3. **三池钻石召唤与 5 合 1 强化**：装备 / 技能 / 同伴三池独立 Lv.1~10 概率成长、7 阶品质、3D 逐张翻牌光柱演出、装备+永久持有双加成、5 合 1 一键合成。
4. **6 大全实装主动技能 & 5 只高精萌宠同伴**：史莱姆连击、剧毒沼泽、连锁闪电、冰霜新星、狂暴光环、陨石火雨；雷鸣小鸡、剧毒蜗牛、翡翠战蛙、秘法雪鸮、赤焰小龙。
5. **多史莱姆军团**：5 只特色史莱姆（翡翠/烈焰/寒冰/雷霆/暗影），即时换色、自动周期释放专属全屏大招、全员共享永久持有加成。
6. **四大每日资源副本**：首领讨伐（钻）、金币矿洞（金）、村庄突袭（水晶 & 叉子）、矮人王挑战（免费装备/技能抽卡），支持真打与通关后一键扫荡。
7. **7 大流派遗物系统（含实战触发 BD）**：14 件遗物，支持**硬币流**（普攻抛射追踪金币弹）、**同伴闪电流**（同伴触发连锁天雷）、**奥术回响流**（技能 35% 概率返还 40% 冷却）。
8. **特性洗练（5 槽）**：`F ~ SS` 品质随机洗练、支持单条锁定、4 色（赤红/幽蓝/翠绿/耀金）羁绊套装加成。
9. **地下挖矿 + 科研树 + 战利品村落 + 离线宝箱**：镐子/3×3 炸弹/纵列钻头无限深挖、8 项蓝矿石永久科技、3 座挂机建筑一键收获、最高 8 小时离线收益、Base64 存档码导入/导出。

## 二次开发 / 魔改数值速查表

| 你想调整什么 | 修改文件 |
| :--- | :--- |
| 关卡怪物血量/攻击/金币膨胀曲线 | `src/data/stages.ts` |
| 6 大金币属性成长与升级费用 | `src/core/GrowthSystem.ts` |
| 武器/防具/技能/同伴数值与 10 级卡池概率 | `src/data/catalog.ts` |
| 5 只史莱姆属性、解锁费用与专属大招 | `src/data/slimes.ts` |
| 四大副本限时、钥匙数与三大祝福倍率 | `src/data/dungeons.ts` |
| 遗物、特性洗练、挖矿掉落、科研与村落产出 | `src/core/EndgameSystem.ts` |
| 战斗主循环、索敌射程、流派触发与随机奇遇 | `src/core/BattleEngine.ts` |
| 舞台比例、角色体型、Bloom 泛光与技能特效 | `src/render/StageCanvas.ts` & `src/render/VfxTextures.ts` |
| 奶油果冻可爱风主题配色与界面布局 | `src/styles.css` & `src/App.tsx` |
| Web Audio 打击音效与奇幻循环 BGM | `src/audio/SoundFX.ts` |

详细文档索引：
- **总控约束宪法与 3 期开发路线图（先读此篇）**：[docs/ROADMAP_AND_CONSTRAINTS.md](./docs/ROADMAP_AND_CONSTRAINTS.md)
- 架构、数值与视觉规范：[docs/DESIGN_AND_ARCH.md](./docs/DESIGN_AND_ARCH.md)
- 能力成长斜率重构与进阶 6 项扩展方案：[docs/GROWTH_SYSTEM_PLAN.md](./docs/GROWTH_SYSTEM_PLAN.md)
- 商业化商城（方案 A）与难度守恒方案：[docs/MONETIZATION_AND_SHOP_PLAN.md](./docs/MONETIZATION_AND_SHOP_PLAN.md)
- 统一 7 阶品质与史莱姆军团（24 只）/ 遗物 / 特性洗练方案：[docs/LEGION_RELIC_TRAIT_PLAN.md](./docs/LEGION_RELIC_TRAIT_PLAN.md)
- 高随机装备（112 件）/ 技能（36 个·含专属特性）/ 同伴（36 只）核心抽卡设计方案：[docs/GEAR_SKILL_COMPANION_PLAN.md](./docs/GEAR_SKILL_COMPANION_PLAN.md)
- 冒险副本（6 日常 + 千层魔塔）与周期性活动（4 周循环 + 14 天主题）方案：[docs/ADVENTURE_AND_EVENTS_PLAN.md](./docs/ADVENTURE_AND_EVENTS_PLAN.md)
- 召唤页面与极稀有电影级演出（红/彩特写 & 伪装反转）方案：[docs/SUMMON_UX_AND_ANIMATION_PLAN.md](./docs/SUMMON_UX_AND_ANIMATION_PLAN.md)
