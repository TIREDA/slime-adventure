# 素材来源与验收记录

由 Codex 负责原创生成、处理、接入和验证全部游戏素材。范围包括角色、怪物、场景、道具、界面图标、装饰、动画、特效、音效和背景音乐。可以使用图像生成工具、原创 SVG、程序绘制、程序动画和音频合成。渲染引擎、开发工具和普通文本排版用的系统字体不计为游戏素材。

[查看 167 张成品及原始图集](./ASSET_CATALOG.md) · [逐图裁切坐标与 SHA-256](./art-sources/manifest.csv)

[补图计划与验收清单](./ASSET_PLAN.md)涵盖下列 57 项、另需替换字符的 32 项，以及战斗贴图、扩展美术和 UI。此处登记来源证据与已验收结果，计划中的项目不计入已完成数量。

## 存量清单

以下为 2026-12-13 在提交 `c0ee30b` 上的核对结果。141 张运行时图片中，110 张已核实，31 张待核实。切图脚本和提交历史可以说明文件如何入库，单凭这些信息无法确认原图由谁生成。

| 范围 | 来源状态 | 后续处理 |
| --- | --- | --- |
| `public/assets/` 顶层 13 张角色、怪物、同伴和场景图 | 待核实 | 核对原图生成记录，缺少证据的重新生成 |
| `public/assets/icons/` 110 张图标 | Codex 原创，已核实 | 保留 6 张原始图集与逐图记录 |
| `public/assets/icons/` 其余 18 张图标 | 待核实 | 核对旧防具、基础技能与基础属性的生成记录 |
| `src/App.tsx`、`src/ui/` 等处的 Lucide 图标和充当图形的 Emoji | 第三方或系统提供 | 替换为 Codex 原创图形，核对锁定、缺图等回退状态 |
| `src/render/`、`src/audio/` 和界面内联图形、动效 | 项目代码实现，作者待核实 | 核对绘制与合成代码来源，无法确认的重新制作 |

## 本次核对明细

### 2026-12-13　已核实的两次接入

本会话由 Codex 使用内置图像生成工具绘制 6 张透明原图。原图、生成任务文件名及每个成品的位置见[原创图标目录](./ASSET_CATALOG.md)，裁切参数和校验值见[逐图清单](./art-sources/manifest.csv)。

| 首次接入 | 批次 | 内容 | 数量 |
| --- | --- | --- | --- |
| `28ef117` | 01～04 | 进阶属性 6、技能 12、同伴 13、导航 5、武器 28、防具 28 | 92 |
| `ea5e6f1` | 05～06 | 战斗界面 9、史莱姆头像 5、副本入口 4 | 18 |

当时已用临时存档检查成长、装备、军团、冒险、商城、召唤与首领战等界面，覆盖 320 × 640、360 × 740 和 390 × 844 三种视口。本次按原参数重切并核对了全部 110 张成品。当前版本的增量内容只做静态路径核对，尚未逐项完成运行时验收。

### 仍待核实的 31 张存量图片

以下文件在初始提交 `d57f5a4` 已存在，本次会话没有对应原图生成记录。

- 顶层角色、怪物、同伴及场景（13）　[`bg-forest.webp`](../public/assets/bg-forest.webp)、[`boss-goblin-king.png`](../public/assets/boss-goblin-king.png)、[`comp-chicken.png`](../public/assets/comp-chicken.png)、[`comp-dragon.png`](../public/assets/comp-dragon.png)、[`comp-frog.png`](../public/assets/comp-frog.png)、[`comp-owl.png`](../public/assets/comp-owl.png)、[`comp-snail.png`](../public/assets/comp-snail.png)、[`fg-foliage.png`](../public/assets/fg-foliage.png)、[`hero-slime.png`](../public/assets/hero-slime.png)、[`monster-frost.png`](../public/assets/monster-frost.png)、[`monster-goblin.png`](../public/assets/monster-goblin.png)、[`monster-magma.png`](../public/assets/monster-magma.png)、[`monster-shadow.png`](../public/assets/monster-shadow.png)
- 旧防具（6）　[`ar_gold.png`](../public/assets/icons/ar_gold.png)、[`ar_leaf.png`](../public/assets/icons/ar_leaf.png)、[`ar_leather.png`](../public/assets/icons/ar_leather.png)、[`ar_phoenix.png`](../public/assets/icons/ar_phoenix.png)、[`ar_rune.png`](../public/assets/icons/ar_rune.png)、[`ar_steel.png`](../public/assets/icons/ar_steel.png)
- 基础技能（6）　[`skill-barrage.png`](../public/assets/icons/skill-barrage.png)、[`skill-frost.png`](../public/assets/icons/skill-frost.png)、[`skill-lightning.png`](../public/assets/icons/skill-lightning.png)、[`skill-meteor.png`](../public/assets/icons/skill-meteor.png)、[`skill-poison.png`](../public/assets/icons/skill-poison.png)、[`skill-rage.png`](../public/assets/icons/skill-rage.png)
- 基础属性（6）　[`stat-aspd.png`](../public/assets/icons/stat-aspd.png)、[`stat-atk.png`](../public/assets/icons/stat-atk.png)、[`stat-critDmg.png`](../public/assets/icons/stat-critDmg.png)、[`stat-critRate.png`](../public/assets/icons/stat-critRate.png)、[`stat-hp.png`](../public/assets/icons/stat-hp.png)、[`stat-hpRegen.png`](../public/assets/icons/stat-hpRegen.png)

### P5 扩容后的图片覆盖

[图鉴路径映射](../src/ui/collectionArt.ts)在补图 06 前将 56 个带 `_t2` 后缀的装备 ID 映射到基础图标，112 件装备当时共用 56 张图，现已逐件独立。以下为补图前的 57 项基线，技能和同伴已于补图 01 完成，余下 21 项已于补图 02 完成。

- **已补齐的引用共 36 项**。技能和同伴的图鉴路径分别指向 `public/assets/icons/skill-<id>.png`、`public/assets/icons/comp-<id>.png`，文件均已接入。
- **已补齐的头像与入口共 21 项**。[军团与副本面板](../src/ui/MetaPanels.tsx)按 ID 加载 19 张新增头像和 2 张新增副本图。

**技能（18）**　盾击震荡 `shield_bash`、音速斩击 `sonic_slash`、泰坦裂地斩 `titan_cleave`、枯萎孢子 `blight_spore`、腐蚀酸雨 `acid_rain`、深渊瘴气 `abyss_miasma`、电弧法球 `spark_orb`、等离子新星 `plasma_nova`、苍穹神罚 `sky_judgement`、寒冰箭雨 `frost_arrow`、冰川突刺 `glacier_spike`、永冬降临 `eternal_winter`、符文飞弹 `rune_missile`、虚空裂隙 `void_rift`、星界奇点 `starlight_singularity`、火星溅射 `ember_spark`、烈焰火柱 `flame_pillar`、恒星耀斑 `solar_flare`

**同伴（18）**　疾风麻雀 `sparrow`、苍穹猎隼 `falcon`、黄金狮鹫 `griffin`、暗影壁虎 `gecko`、剧毒眼镜蛇 `cobra`、深渊蛇怪 `basilisk`、泡泡蝌蚪 `tadpole`、六角蝾螈 `axolotl`、深海幼蛸 `kraken_jr`、灵火幼狐 `fox_cub`、啸风白虎 `white_tiger`、天狼星兽 `celestial_wolf`、火苗幼龙 `whelp`、霜翼亚龙 `frost_wyrm`、翡翠古龙 `emerald_dragon`、微光小精灵 `wisp`、月影仙灵 `moon_fairy`、星界幻灵 `astral_mage`

**史莱姆（19）**　沼泽毒液 `venom`、岩石守卫 `stone`、清风嫩芽 `sprout`、圣光牧师 `priest`、矿工铁镐 `miner`、暗夜蝙蝠 `bat`、蜜糖布丁 `pudding`、发条机甲 `mech`、炼金富豪 `alchemist`、樱花剑豪 `sakura`、深海人鱼 `mermaid`、幽灵船长 `captain`、赤焰龙裔 `dragonkin`、极光女神 `aurora`、星界大魔导 `archmage`、时间旅者 `traveler`、绯红女武神 `valkyrie`、万象共鸣体 `echo`、创世星灵 `genesis`

**副本（2）**　符文秘境 `rune_secret`、萌宠乐园 `pet_paradise`

## 新增与替换记录

每批记录生成日期、覆盖文件或资源 ID、生成方式、生成任务记录或原创源代码路径，以及接入后的检查结果。同一批可合并记录，明确列出例外。仅做裁切、改色、描摹或格式转换不能证明原始素材由 Codex 生成。

验收时核对文件清单、代码引用、运行时加载及回退画面。检查手机窄屏下的清晰度、透明边缘和动画表现，试听音效及音乐。所有存量项都有生成依据或已完成原创替换后，才能标记全量通过。

### 2026-12-13　补图 01 · 技能与同伴（基于 `708ee44`，素材提交 `7fd06d5`）

上方 P5 明细中的 18 个技能和 18 个同伴按列出顺序对应[图集 07～10](./ASSET_CATALOG.md)。Codex 使用内置图像生成工具原创绘制并保留四张透明原图，生成文件名见目录，逐图坐标及双份 SHA-256 见[清单](./art-sources/manifest.csv)。Sharp 等比缩放、居中补边，36 张 128 × 128 PNG 复切一致。现有运行时图片 177 张，其中 146 张已核实，原有 31 张仍待核实。

技能栏及图鉴沿用原路径。同伴保留全身，[同伴路径函数](../src/data/catalog.ts)供图鉴及[战斗舞台](../src/render/StageCanvas.ts)共用，优先使用 spriteAsset，缺省读取同伴图标。纹理加载失败时依次回退到小鸡和主角。第 04 批仍需逐只检查全部 36 种同伴的战斗表现。

在隔离的 Chromium 会话中以临时数据检查 320 × 640、360 × 740、390 × 844。验证全部新增图标的图鉴锁定与解锁状态、模拟召唤结果、六槽技能轮换和同伴栏，抽查透明边缘与小尺寸显示。18 只新同伴分组上阵并换队，未见缺图请求、页面或控制台错误。npm test 通过 70 项，npm run build 通过，Vite 提示 Pixi 分块超过 500 kB。

### 2026-12-13　补图 02 · 军团头像与副本入口（基于 `05d73d3`，待提交）

Codex 使用内置图像生成工具原创绘制[图集 11～13](./ASSET_CATALOG.md)，按上方 P5 史莱姆及副本明细顺序接入。前 18 只选用重绘版，以身体轮廓、动作及神态区分角色，创世星灵保留圆顶造型，与两个副本同图集。三份未修改原图与生成输出一致，按[清单](./art-sources/manifest.csv)用 Sharp 等比居中缩放至 120 × 120，四边各补 4 像素透明边，输出质量 95 的调色板 PNG。21 张复切均逐字节一致。现有 198 张运行时图片，其中 167 张已核实，原有 31 张仍待核实。

[军团和冒险面板](../src/ui/MetaPanels.tsx)统一按 ID 读取头像与入口。仅更新面板，战斗形象留给第 05 批。在隔离的 Chromium 中用临时数据渲染实际面板，覆盖 320 × 640、360 × 740、390 × 844，检查全部 24 个头像与 6 个副本入口。初始角色保持解锁，其余角色检查锁定与解锁。副本按实际机制检查钥匙耗尽和可挑战。抽查 38 与 42 像素显示及透明边缘，复测无缺图、页面或控制台错误。npm test 通过 70 项，npm run build 通过，Vite 提示 Pixi 分块超过 500 kB。


### 2026-12-13　成就与荣誉段位系统（简洁版 UI · 仅复用已核实素材）

- **接入范围**：[成就弹窗](../src/ui/AchievementModal.tsx) 与 [主界面入口](../src/App.tsx) 仅复用已核实原创图标 `public/assets/icons/hud-trophy.png`，其余段位标签、称号徽标与进度条均采用纯 CSS 与系统排版文本实现，未新增任何第三方图标库图形或系统 Emoji。
- **后续美术计划**：10 阶荣誉段位专属徽章边框与 6 大成就分类专属勋章图标留待后续美术迭代由 Codex 原创生成并按本记录规范补齐验收。


### 2026-12-13　Phase 6A 战力诊断、全局 BD 预设与轻托管（纯 CSS 排版 · 零新增第三方图标）

- **接入范围**：[战力诊断弹窗](../src/ui/BattleAnalyticsModal.tsx)、[全局配装条](../src/ui/LoadoutBar.tsx) 与 [主界面轻托管交互](../src/App.tsx) 全部采用纯 CSS 进度条、徽标与系统排版文本实现，未引入任何第三方图标库图形或系统 Emoji。
- **验收要点**：复用右上角已有战力徽章作为诊断入口，不新增顶部 HUD 按钮；省电挂机与自动重试首领开关收束在现有设置下拉菜单与刷金状态胶囊内。

### 2026-12-14　补图 06 · 二阶装备（基于 `b3cc21f`，待提交）

Codex 会话 `01a27057-43c8-70f0-b4b9-a7333c01dd41` 使用内置图像生成工具原创绘制[二阶武器和防具](./ASSET_CATALOG.md#补图-06二阶装备)，各 28 件。两张透明原图均为 948 × 1659，按装备表顺序每行四件。[清单](./art-sources/manifest.csv)的 06-weapons.png、06-armors.png 行记录全部 ID、裁切框和源图及成品 SHA-256。Node 24 运行 `node scripts/equipment-art.mjs`，按透明度连通区域分离相邻图形，保留三像素内的半透明边缘，合并光年疾风枪的独立尾迹。Sharp 等比居中缩至 120 × 120，四周各加 4 像素透明边，输出质量 98 的调色板 PNG。加 `--check` 复切，56 张逐字节一致。

[共用取图函数](../src/ui/collectionArt.ts)保留装备表内的完整 ID，一阶图不变。[两阶对照](./art-sources/06-review.png)中二阶增加金饰和宝石，寒铁战斧由单面变双面，疾风回旋刃改为环刃。烈焰巨剑两阶颜色相近，二阶以宽刃和方形剑柄宝石区分。图中没有独立角色。隔离 Chrome 临时数据挂载实际图鉴及召唤结果面板，在 320 × 640、360 × 740、390 × 844 核对 112 件装备的锁定、解锁和模拟召唤路径与解码，抽查 44 与 32 像素显示及透明边缘。补齐临时页签图标后复测无缺图或控制台错误。npm test 通过 84 项，npm run build 通过，Pixi 分块仍超过 500 kB。原有 31 张存量图仍待核实。
