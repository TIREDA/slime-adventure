# 素材来源与验收记录

由 Codex 负责原创生成、处理、接入和验证全部游戏素材。范围包括角色、怪物、场景、道具、界面图标、装饰、动画、特效、音效和背景音乐。可以使用图像生成工具、原创 SVG、程序绘制、程序动画和音频合成。渲染引擎、开发工具和普通文本排版用的系统字体不计为游戏素材。

[查看成品及原始图集](./ASSET_CATALOG.md) · [逐图裁切坐标与 SHA-256](./art-sources/manifest.csv)

[补图计划与验收清单](./ASSET_PLAN.md)涵盖下列 57 项、补图 03 已替换字符的 32 项，以及战斗贴图、扩展美术和 UI。此处登记来源证据与已验收结果，计划中的项目不计入已完成数量。

截至补图 09，352 张运行时图片均有原创记录。第 09 批另有 27 个原创内联 SVG。[程序素材待重制清单](#程序素材待重制清单)中的旧实现仍待核实。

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

### 初始待核实的 31 张存量图片

以下文件在初始提交 `d57f5a4` 已存在，当时没有对应原图生成记录。下列链接指向补图 08 的新版成品或停用存档，原版来源仍待核实。

- 顶层角色、怪物、同伴及场景（13）　[`bg-forest.webp`](../public/assets/bg-forest.webp)、[`boss-goblin-king.png`](../public/assets/boss-goblin-king.png)、[`comp-chicken.png`](../public/assets/comp-chicken.png)、[`comp-dragon.png`](../public/assets/comp-dragon.png)、[`comp-frog.png`](../public/assets/comp-frog.png)、[`comp-owl.png`](../public/assets/comp-owl.png)、[`comp-snail.png`](../public/assets/comp-snail.png)、[`fg-foliage.png`](../public/assets/fg-foliage.png)、[`hero-slime.png`](../public/assets/hero-slime.png)、[`monster-frost.png`](../public/assets/monster-frost.png)、[`monster-goblin.png`](../public/assets/monster-goblin.png)、[`monster-magma.png`](../public/assets/monster-magma.png)、[`monster-shadow.png`](../public/assets/monster-shadow.png)
- 旧防具（6）　[`ar_gold.png`](./art-sources/retired/ar_gold.png)、[`ar_leaf.png`](./art-sources/retired/ar_leaf.png)、[`ar_leather.png`](./art-sources/retired/ar_leather.png)、[`ar_phoenix.png`](./art-sources/retired/ar_phoenix.png)、[`ar_rune.png`](./art-sources/retired/ar_rune.png)、[`ar_steel.png`](./art-sources/retired/ar_steel.png)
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

技能栏及图鉴沿用原路径。同伴保留全身，[同伴路径函数](../src/data/catalog.ts)供图鉴及[战斗舞台](../src/render/StageCanvas.ts)共用，优先使用 spriteAsset，缺省读取同伴图标。纹理加载失败时依次回退到小鸡和主角。第 04 批已完成逐只检查并更新战斗取图顺序。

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

### 2026-12-14　补图 03 · 遗物、科研与村落（基于 `b3cc21f`，待提交）

Codex 会话 `01a2704d-5a20-7981-8515-e015c5c14672` 使用内置图像生成工具按[提示词](./art-sources/03-prompts.md)原创绘制[图集 03a～03d](./ASSET_CATALOG.md#03a财富面具与项链)。四份透明 PNG 与生成输出逐字节一致。[计划表](./ASSET_PLAN.md#03遗物科研与建筑)中 21 件遗物、8 项科研、3 座建筑均按 ID 独立出图，无跨项复用。03c 下排为建筑，03d 为科研。按[清单](./art-sources/manifest.csv)用 Sharp 裁切、等比居中缩至 120 × 120，四边各补 4 像素透明边，输出质量 95 的调色板 PNG，32 张复切与成品及 SHA-256 均一致。保留原有 31 张待核实标记。

[面板](../src/ui/EndgamePanels.tsx)按 ID 加载图标，移除对应数据中的字符图形。同槽三件并排，遗物显示 38 像素，科研与建筑内容宽 42 像素。等高无名称剪影及面部对照中，rel_mask_skill、rel_mask_crit、rel_mask_phantom 分别为圆顶笑口、双角压眉龇牙、偏锋高低眼冷笑。rel_stat_comp 单脚昂首闭眼张喙，rel_stat_skill 盘尾回望眯眼闭口，rel_stat_slime 低伏蓄跳蹙眉抿嘴。三座均保留底座。按实际行距调整裁切，缩小后未发现易混项，无需重绘。

隔离 Chrome 临时数据挂载实际面板，检查 320 × 640、360 × 740、390 × 844。验证 21 件遗物锁定和解锁、同槽换装、升级与生效标记、8 项科研升级及满级和缺矿禁用、3 座建筑扩建。抽查透明边缘，无横向溢出、缺图响应、页面或控制台错误。资源消耗与通用入口字符仍归第 09 批。npm test 通过 84 项，npm run build 通过，Pixi 分块超过 500 kB 的提示仍在。

### 2026-12-14　补图 04 · 同伴战斗形象（基于 `b3cc21f`，待提交）

Codex 会话 `01a2704d-92bd-7a13-aef0-92a414fa71dd` 使用内置图像生成工具按[角色表](./ROLE_ART.md)原创绘制[图集 04a、04b](./ASSET_CATALOG.md#04a同伴战斗形象一)。两张透明原图与工具输出逐字节一致。31 个 ID、裁切坐标和两份 SHA-256 见[清单](./art-sources/manifest.csv)中 `battle-comp-` 开头的记录。Sharp 等比居中缩至 120 × 120，四边各加 4 像素透明边，输出质量 95 的调色板 PNG。复切 31 张均逐字节一致，透明边检查通过。

[舞台](../src/render/StageCanvas.ts)加载 `public/assets/comp-<id>.png`。原有 13 张图标和补图 01 的 18 张全身图保留作同 ID 战斗图加载失败时的回退，其中 29 张沿用作图鉴和召唤图。原有 `chicken`、`snail`、`frog`、`owl`、`dragon` 沿用 spriteAsset，来源仍待第 08 批核实。旧图鉴中两只同名蝌蚪的足部特征与角色表相反，本批按角色表区分，[图鉴和召唤](../src/ui/collectionArt.ts)同步使用这两张新战斗图。

[无名称剪影与小尺寸对照](./art-sources/04-review.png)按角色表每行六只排列。原先站姿相近的 forest_fox 与 fox_cub 改为围尾回望和伏地吐舌，frost_wolf 与 celestial_wolf 分别闭眼长嗥和睁眼腾跃，两只白虎分别潜行和端坐。tadpole 无足仰望张口，tadpole_scout 有足平游抿嘴。whelp_green 抱尾、whelp 仰首喷火，与古龙的抬爪和盘身分开。wisp 弯眼起跳，wisp_sprite 圆眼前飞。复查轮廓、眼口和 34／38／42 像素显示时可分辨。

在隔离 Chrome 临时存档中检查 320 × 640、360 × 740、390 × 844。每个视口核对 36 张舞台纹理、逐只上阵、八轮五只换队、图鉴初始与全解锁状态。针对左侧裁切和底排贴近任务条，调整画布对齐及[队形坐标](../src/core/BattleEngine.ts)。复测混排赤焰小龙、雪鸮、狮鹫、幼蛸和霜翼亚龙，抽查攻击与暗色背景，未见邻伴遮脸。正常加载无缺图、页面或控制台错误。单独拦截 sparrow 战斗图，确认纹理回退到对应图鉴图。npm test 通过 84 项，npm run build 通过，Pixi 分块超过 500 kB 的提示仍在。

### 2026-12-14　补图 05 · 主战史莱姆与章节场景（基于 `b3cc21f`，待提交）

Codex 依据[角色对照表](./ROLE_ART.md)与现有头像，用[原创路径和渐变](../scripts/battle-art.mjs)绘制除翡翠外的 23 个角色，按 [SLIME_CATALOG](../src/data/slimes.ts) 顺序排成 5 × 5 透明图集，末两格留空。每格 384 × 384，等比缩至 128 × 128，Sharp 调色板 PNG 质量 98。[场景代码](../scripts/landscapes.mjs)按固定种子绘制 magma-cavern、shadow-ruins、frost-peak 三张 1080 × 920 SVG，原尺寸输出无损 WebP。[目录及对照图](./ASSET_CATALOG.md#补图-05主战与场景)列出原图与成品，[清单](./art-sources/manifest.csv)中 batch05- 开头的 26 行均通过源文件与成品 SHA-256、复切逐字节校验。复现用 Node 24，在项目目录运行 `node scripts/battle-art.mjs` 和 `node scripts/check-battle-art.mjs`。

[战斗舞台](../src/render/StageCanvas.ts)按 ID 切换主战与助战，缺图时回退到染色翡翠。检查 24 组头像、战斗图、42 像素缩图和等高剪影。相近组遮住配饰后，venom 斜峰露牙，shadow 高背侧笑，frost 扁身抿嘴。将 shadow 双眼左移以免压到边线。priest 与 pudding 同为闭眼小口，缩小后主要靠合掌上浮和歪身下塌区分。genesis 展翼悬浮，与 emerald 落地圆顶区分。翡翠战斗图、森林和草叶仍属第 08 批待核实项。浏览器页签复用已核实的 slime-emerald 头像。

隔离 Chrome 临时修改运行时状态，在 320 × 640、360 × 740、390 × 844 分别遍历 24 个主战和第 1～41 关，核对四主题、三时段及回到森林。抽查透明边缘、跳跃、横向拼接与前景遮挡。降低古堡最高塔避免旗帜被截，森林以外隐藏草叶和林间光束。模拟移除 flame 和 shadow-ruins 纹理，验证角色与背景回退。复测无缺图、页面或控制台错误。战斗舞台没有锁定展示，本批未改军团解锁逻辑。npm test 通过 84 项，npm run build 通过，仍有 Pixi 分块超过 500 kB 的提示。

### 2026-12-14　补图 06 · 二阶装备（基于 `b3cc21f`，待提交）

Codex 会话 `01a27057-43c8-70f0-b4b9-a7333c01dd41` 使用内置图像生成工具原创绘制[二阶武器和防具](./ASSET_CATALOG.md#补图-06二阶装备)，各 28 件。两张透明原图均为 948 × 1659，按装备表顺序每行四件。[清单](./art-sources/manifest.csv)的 06-weapons.png、06-armors.png 行记录全部 ID、裁切框和源图及成品 SHA-256。Node 24 运行 `node scripts/equipment-art.mjs`，按透明度连通区域分离相邻图形，保留三像素内的半透明边缘，合并光年疾风枪的独立尾迹。Sharp 等比居中缩至 120 × 120，四周各加 4 像素透明边，输出质量 98 的调色板 PNG。加 `--check` 复切，56 张逐字节一致。

[共用取图函数](../src/ui/collectionArt.ts)保留装备表内的完整 ID，一阶图不变。[两阶对照](./art-sources/06-review.png)中二阶增加金饰和宝石，寒铁战斧由单面变双面，疾风回旋刃改为环刃。烈焰巨剑两阶颜色相近，二阶以宽刃和方形剑柄宝石区分。图中没有独立角色。隔离 Chrome 临时数据挂载实际图鉴及召唤结果面板，在 320 × 640、360 × 740、390 × 844 核对 112 件装备的锁定、解锁和模拟召唤路径与解码，抽查 44 与 32 像素显示及透明边缘。补齐临时页签图标后复测无缺图或控制台错误。npm test 通过 84 项，npm run build 通过，Pixi 分块仍超过 500 kB。原有 31 张存量图仍待核实。

### 2026-12-14　补图 07 · 商城与双周活动（基于 `b3cc21f`，待提交）

Codex 按[生成描述](./art-sources/07-prompts.md)用内置图像生成工具原创绘制两张 1254 × 1254 原图。[图文目录](./ASSET_CATALOG.md#补图-07商城与双周活动)列出全部成品。[清单](./art-sources/manifest.csv)中 07-shop.png 和 07-events.png 共 15 行记录 ID、坐标、原图和成品 SHA-256。运行 [node scripts/shop-art.mjs](../scripts/shop-art.mjs) 复切，加 `--check` 比对。Sharp 输出 11 张 128 × 128 透明 PNG 和 4 张 800 × 200 WebP，全部复切一致。现有 358 张运行时图片，327 张已核实，原有 31 张仍待核实。

商城图集前八格直接裁切，第九格礼盒与已核实的 slime-flame、slime-captain、slime-valkyrie 头像分别组合。[等高剪影及 40、32 像素对照](./art-sources/07-roles.png)中，烈焰下宽上尖、正面张嘴笑，船长卷尾悬浮、独眼斜睨露牙，女武神展翼前冲、蹙眉张口。头像内收后透明边通过，女武神礼盒移至左下避开脸部，三者均可辨认。活动图使用道具及旗帜面具，无新增角色。

[商城](../src/ui/ShopModal.tsx)按商品 ID 取图，推关 S1～S4 和活动战令共用星章票券。两款限时破局补给在独立提示区，沿用文字展示。[冒险页](../src/ui/MetaPanels.tsx)按双周主题切换横幅。隔离 Chrome 挂载实际面板，在 320 × 640、360 × 740、390 × 844 核对特惠、五档钻石、战令门槛及解锁切换、四种主题。缩小冒险标签内边距后窄屏入口完整可见。正常加载无缺图、页面或控制台错误。拦截首充图及星界横幅，确认分别回退到 hud-shop 和隐藏横幅保留操作。npm test 通过 84 项，npm run build 通过，Pixi 分块仍超过 500 kB。

### 补图 08　旧图复核

2026-12-14 · 基于 `b3cc21f`，待提交。旧版 31 张均缺少可核对的原始生成记录。Codex 以原路径重制 25 张，[逐项成品及原图](./ASSET_CATALOG.md#补图-08旧图复核)包含 5 张敌方贴图、翡翠、5 只同伴、森林两层、6 个技能和 6 个属性。五只同伴的图鉴与战斗继续共用全身图。新版仅替换纹理，沿用舞台的首领贴图复用规则。

[生成描述](./art-sources/08-prompts.md)记录内置图像生成工具的三张原图。两张 1086 × 1448 透明图集沿格间空隙裁切，战蛙与赤焰小龙、暴击率与暴击伤害分段划界。去透明边后等比缩放，敌方输出 256 方图，其余 128 方图，四边至少留 4 像素。森林原画缩放后水平镜像拼接，前景由 Codex 原创 SVG 重复平铺。[处理脚本](../scripts/legacy-art.mjs)使用 Node 24 和 Sharp，运行 `node scripts/legacy-art.mjs --check` 复切 25 张逐字节一致。[逐图清单](./art-sources/manifest.csv)包含原图及输出 SHA-256，352 个运行路径各有一条记录，成品校验全部通过。

[图鉴取图](../src/ui/collectionArt.ts)按装备表完整 ID 加载新版。下列旧图移出 public，保留存档，不计入运行图片。

| 旧图 | 结论 | 现用图 |
| --- | --- | --- |
| [ar_gold](./art-sources/retired/ar_gold.png) | 停用，来源待核实 | [equip-ar_gold](../public/assets/icons/equip-ar_gold.png) |
| [ar_leaf](./art-sources/retired/ar_leaf.png) | 停用，来源待核实 | [equip-ar_leaf](../public/assets/icons/equip-ar_leaf.png) |
| [ar_leather](./art-sources/retired/ar_leather.png) | 停用，来源待核实 | [equip-ar_leather](../public/assets/icons/equip-ar_leather.png) |
| [ar_phoenix](./art-sources/retired/ar_phoenix.png) | 停用，来源待核实 | [equip-ar_phoenix](../public/assets/icons/equip-ar_phoenix.png) |
| [ar_rune](./art-sources/retired/ar_rune.png) | 停用，来源待核实 | [equip-ar_rune](../public/assets/icons/equip-ar_rune.png) |
| [ar_steel](./art-sources/retired/ar_steel.png) | 停用，来源待核实 | [equip-ar_steel](../public/assets/icons/equip-ar_steel.png) |

[等高剪影及缩图](./art-sources/08-review.png)按 34、38、42 像素对照。忽略冠饰后，普通哥布林弓背侧瞥歪笑，王宽肩张臂怒吼。小鸡和雪鸮均为闭眼，靠抬脚张喙与斜展翼闭喙区分。赤焰小龙与战蛙都在腾跃，前者垂脚露牙，后者蹬腿侧视，调整裁切后翼尖和指尖完整。翡翠保留头像的双叶、圆眼与粉腮。

隔离 Chrome 在 320 × 640、360 × 740、390 × 844 通过临时状态检查五只同伴同场、[森林滚动接缝及首领落地](./art-sources/08-stage.png)、[暗色场景三种怪物](./art-sources/08-dark.png)，以及技能、同伴和防具图鉴锁定与解锁状态。未观察到缺图或控制台错误。npm test 通过 84 项，npm run build 通过，Pixi 分块仍超过 500 kB。

### 补图 09　通用图形与程序素材核对

2026-12-14 · 基于 `b3cc21f` 和工作区前序补图，尚未提交。Codex 在 [GameIcons.tsx](../src/ui/GameIcons.tsx) 直接绘制 24 × 24 坐标的 SVG，源代码即原稿。无新图集、裁切或运行时图片，沿用原清单的 PNG 校验值。

| 用途 | 资源 ID 与复用关系 |
| --- | --- |
| 锁定与设置 | Lock、Unlock 共用锁身，Music、Volume2、VolumeX、Download、FastForward、RotateCcw、RefreshCw。音量共用喇叭，刷新镜像复用回转箭头 |
| 操作与召唤 | Check、Play、Zap、KeyRound、Sparkles、Wand2、Gift |
| 矿区和养成 | Dices、Pickaxe、Bomb、Drill、Fork、Crystal、Ore、Rock、Chest、Stone、Flask。水晶用绿晶，重铸石用紫石，矿石用蓝矿块 |
| 已核实 PNG | Coins、Gem、Trophy 对应 hud-coin、hud-gem、hud-trophy，祝福沿用 hud-atk、hud-gold、hud-aspd |

从 [主界面](../src/App.tsx)、[图鉴和召唤](../src/ui/CollectionPanels.tsx)、[养成和挖矿](../src/ui/EndgamePanels.tsx)、[军团与冒险](../src/ui/MetaPanels.tsx)、[召唤演出](../src/ui/SummonStageOverlay.tsx) 移除图标库引用，同步移除包依赖、锁文件记录与分包规则。[商城](../src/ui/ShopModal.tsx)领取标记改用 Check。旧 GameIcons 内未使用的技能、祝福和副本 SVG 停用，原作者待核实。移除装备、技能、同伴、史莱姆、副本和祝福数据中的字符图标以及快照和抽取结果的冗余字段。战斗、奇遇和奖励通知改用名称，矿格保持未探明和已挖掘状态不显示资源。

[实测截图](./art-sources/09-review.png)从左至右为设置与锁定、挖矿、模拟通关奖励。隔离 Chrome 分别在 320 × 640、360 × 740、390 × 844 检查新档及临时解锁档，切换静音、挖矿工具、科研、村落、魔塔、周期活动和军团。调整窄屏设置菜单后复查，无横向页面溢出，正常加载未观察到缺图或控制台错误。另模拟战报图片加载失败，三档都生成带召唤池名的 PNG。静态复核商城缺图改用 hud-shop，活动横幅失败时隐藏。未逐一模拟所有商品和活动的加载失败。

[回归测试](../scripts/game-icons.test.mjs)检查源码字符、图标库引用、6 条复用路径和锁定标签。npm test 通过 86 项，npm run build 通过，Pixi 分块 649.80 kB，仍有体积提示。

#### 程序素材待重制清单

核对了初始提交 `d57f5a4`、召唤演出 `0e23712`、战斗扩展 `4e08722` 等记录。提交历史可追踪代码变动，缺少证明下列旧素材由 Codex 原创的生成记录。六组仍在使用，来源待核实，列入后续重制。本批只调整其中的字符展示。已登记的角色、背景、图标和普通文字排版不重复计算。

| 代码位置 | 待重制内容 | 复验重点 |
| --- | --- | --- |
| [StageCanvas](../src/render/StageCanvas.ts) | 大气粒子、叠色、角色运动、首领落地、技能和大招演出 | 普通怪与首领重心、轻重角色节奏、低功耗模式 |
| [VfxTextures](../src/render/VfxTextures.ts) | 柔光、投影、星爆、烟团、斩弧、陨石、冰刺、法球 | 透明边缘和亮暗背景 |
| [ProjectileRenderer](../src/render/ProjectileRenderer.ts)、[VfxHelpers](../src/render/VfxHelpers.ts) | 8 类弹道、闪电折线、金币绘制和伤害字样式 | 普通与暴击、连击与回收 |
| [styles.css](../src/styles.css)、[SummonStageOverlay](../src/ui/SummonStageOverlay.tsx) | 界面扫光、弹出、翻转、召唤光柱、旋转、闪光、收缩和震动 | 稀有度、反转、跳过、减少动态效果 |
| [SummonReportCard](../src/ui/SummonReportCard.ts) | Canvas 背景、展示框、印章及装饰 | 正常与缺图导出 |
| [SoundFX](../src/audio/SoundFX.ts) | 16 个 play 方法的音效合成和循环背景音乐 | 解锁、静音、恢复、连发限频与循环衔接 |

### 2026-12-14　独立小游戏页面原创内联 SVG（第 10 批）

2026-12-14 · 在 [MinigameArt.tsx](../src/ui/minigames/MinigameArt.tsx) 中原创绘制 6 组独立小游戏矢量图形，源代码即原稿，未引入第三方图标库或系统 Emoji：

| 组件名称 | 用途 | 规格说明 |
| --- | --- | --- |
| `BackArrowIcon` | 独立小游戏顶栏返回按钮 | 24 × 24 矢量描边返回箭头 |
| `MonopolyPawnIcon` | 星界大富翁棋盘史莱姆棋子 | 32 × 32 带皇冠史莱姆棋子 |
| `DiceFaceIcon` | 星界大富翁中央 1~6 点骰子 | 32 × 32 圆角立体骰子（动态 1~6 点阵） |
| `DeepSeaShellIcon` | 深海翻牌寻宝未翻开卡背 | 36 × 36 深海贝壳秘宝徽章 |
| `DragonEggArt` | 龙族庆典 4 阶段龙蛋舞台 | 120 × 140 龙蛋插画（随进度呈现 0/25/50/75% 裂纹与龙焰光效） |
| `GoldenGoblinArt` | 愤怒哥布林节讨伐靶场 | 120 × 110 黄金哥布林插画 |
