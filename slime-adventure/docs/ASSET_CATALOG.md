# 原创图标目录与原始图集

2026-12-14 · [返回来源与验收记录](./ASSET_ORIGIN.md)

第 09 批新增 [27 个内联 SVG](../src/ui/GameIcons.tsx)，复用 6 张 HUD 图标。查看[按用途分类的 ID](./ASSET_ORIGIN.md#补图-09通用图形与程序素材核对)和[界面实测](./art-sources/09-review.png)。以下 PNG 数量保持不变。

图标部分共 **21 张透明 PNG 图集**，裁切及组合得到 **278 张独立图标**。图集保存在 [art-sources](./art-sources/)，成品在 [public/assets/icons](../public/assets/icons/)。图集只用于追溯和重新切图，不随游戏加载。点击下方图集名称查看原图，点击单个文件名查看成品。

| 批次 | 原始图集 | 原图尺寸 | 排列 | 成品 | 首次提交 |
| --- | --- | --- | --- | --- | --- |
| 01 | [进阶属性、技能与导航](./art-sources/01-growth-skills.png) | 1122 × 1402 | 4 列 × 5 行 | 20 张 | `28ef117` |
| 02 | [同伴与导航](./art-sources/02-companions.png) | 1254 × 1254 | 4 列 × 4 行 | 16 张 | `28ef117` |
| 03 | [武器](./art-sources/03-weapons.png) | 948 × 1659 | 4 列 × 7 行 | 28 张 | `28ef117` |
| 04 | [防具](./art-sources/04-armor.png) | 948 × 1659 | 4 列 × 7 行 | 28 张 | `28ef117` |
| 05 | [战斗界面](./art-sources/05-hud.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | `ea5e6f1` |
| 06 | [军团头像与副本](./art-sources/06-slimes-dungeons.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | `ea5e6f1` |
| 07 | [补图 01 · 技能](./art-sources/07-skills.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 7fd06d5 |
| 08 | [补图 01 · 技能](./art-sources/08-skills.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 7fd06d5 |
| 09 | [补图 01 · 同伴](./art-sources/09-companions.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 7fd06d5 |
| 10 | [补图 01 · 同伴](./art-sources/10-companions.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 7fd06d5 |
| 11 | [补图 02 · 史莱姆头像](./art-sources/11-slimes.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 待提交 |
| 12 | [补图 02 · 史莱姆头像](./art-sources/12-slimes.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 待提交 |
| 13 | [补图 02 · 创世星灵与副本](./art-sources/13-slimes-dungeons.png) | 2172 × 724 | 3 列 × 1 行 | 3 张 | 待提交 |
| 03a | [补图 03 · 财富、面具与项链](./art-sources/03a-endgame.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 待提交 |
| 03b | [补图 03 · 羽毛、书籍与雕像](./art-sources/03b-endgame.png) | 1254 × 1254 | 3 列 × 3 行 | 9 张 | 待提交 |
| 03c | [补图 03 · 圣杯与村落建筑](./art-sources/03c-endgame.png) | 1536 × 1024 | 3 列 × 2 行 | 6 张 | 待提交 |
| 03d | [补图 03 · 科研](./art-sources/03d-endgame.png) | 1774 × 887 | 4 列 × 2 行 | 8 张 | 待提交 |
| 04a | [补图 04 · 同伴战斗形象（一）](./art-sources/04a-companions.png) | 1254 × 1254 | 4 列 × 4 行 | 16 张 | 待提交 |
| 04b | [补图 04 · 同伴战斗形象（二）](./art-sources/04b-companions.png) | 1254 × 1254 | 4 列 × 4 行，末格留空 | 15 张 | 待提交 |

## 使用与复核

- **生成记录**　图集 01～06 由 Codex 会话 `01a26f30-6dee-7e01-8ebc-c60eedb08e46` 使用内置图像生成工具原创绘制。各批次保留工具输出的原始文件名和未修改的原图。风格统一采用深棕轮廓、高光和明亮色块，以便小尺寸识别。
- **切图参数**　[下载逐图裁切坐标及 SHA-256 清单](./art-sources/manifest.csv)。行、列从 1 开始，像素坐标以原图左上角为 (0, 0)。用 Sharp 按左、上、宽、高提取，保持比例居中缩放、透明补边并输出调色板 PNG。第 05 批为 96 × 96，使用默认质量，其余为 128 × 128，质量参数 95。图集 07～10 由 Codex 会话 `01a26ff0-cf90-7691-9e4c-e059bccf9578` 使用内置图像生成工具绘制，等比居中缩至 120 × 120 后四边各补 4 像素透明边，再输出质量 95 的调色板 PNG。各行间距有差异，请按清单裁切。图集 11～13 由 Codex 会话 `01a26ff7-eefb-7d51-b274-71a1fee542dc` 使用内置图像生成工具绘制，沿用图集 07～10 的切图参数。
- **核验结果**　图集 01～06 的 6 张归档图与生成工具输出的 SHA-256 均一致。按原参数重切后，110 个文件与当前项目成品逐字节一致，且与两次提交新增的图标文件集合相符。图集 07～10 与工具输出逐字节一致，复切的 36 张 PNG 与成品逐字节一致。图集 11～13 与工具输出逐字节一致，21 张成品复切一致。

图集 03a～03d 由 Codex 使用内置图像工具绘制，沿用图集 07～10 的切图参数。见[生成提示词](./art-sources/03-prompts.md)和[面板接入](../src/ui/EndgamePanels.tsx)。

图集 04a、04b 另含 31 张独立同伴战斗图，使用图集 07～10 的切图参数，成品位于 [public/assets](../public/assets/)，由[战斗舞台](../src/render/StageCanvas.ts)加载。[36 只同伴剪影与小图对照](./art-sources/04-review.png)按[角色表](./ROLE_ART.md)顺序排列。

## 接入位置

| 用途 | 代码入口 |
| --- | --- |
| 进阶属性、战斗资源、技能栏、祝福和底部导航 | [App.tsx](../src/App.tsx) |
| 武器、防具、技能、同伴及召唤结果 | [图鉴路径映射](../src/ui/collectionArt.ts) · [图鉴与召唤面板](../src/ui/CollectionPanels.tsx) |
| 军团、资源副本和副本结算 | [MetaPanels.tsx](../src/ui/MetaPanels.tsx) |
| 商城、召唤特写、战报 | [商城](../src/ui/ShopModal.tsx) · [特写](../src/ui/SummonStageOverlay.tsx) · [战报](../src/ui/SummonReportCard.ts) |

**接入时的界面截图**　[成长](./previews/growth.png) · [进阶](./previews/advanced.png) · [装备](./previews/gear.png) · [首领战](./previews/boss.png)。截图用于展示原接入效果，不计入原创图标数量。

## 01　进阶属性、技能与导航

[打开原图](./art-sources/01-growth-skills.png) · 生成文件 `exec-8dd2a4c6-2b8b-4a51-a0c5-39ec4b73e425.png`

| 原图行列 | 预览 | 名称或用途 | 成品文件 |
| --- | --- | --- | --- |
| 1 行 1 列 | <img src="../public/assets/icons/stat-doubleShot.png" width="40" alt="双重射击"> | 双重射击 | [`stat-doubleShot.png`](../public/assets/icons/stat-doubleShot.png) |
| 1 行 2 列 | <img src="../public/assets/icons/stat-skillHaste.png" width="40" alt="技能急速"> | 技能急速 | [`stat-skillHaste.png`](../public/assets/icons/stat-skillHaste.png) |
| 1 行 3 列 | <img src="../public/assets/icons/stat-companionSynergy.png" width="40" alt="同伴协同"> | 同伴协同 | [`stat-companionSynergy.png`](../public/assets/icons/stat-companionSynergy.png) |
| 1 行 4 列 | <img src="../public/assets/icons/stat-bossBreaker.png" width="40" alt="Boss 破甲"> | Boss 破甲 | [`stat-bossBreaker.png`](../public/assets/icons/stat-bossBreaker.png) |
| 2 行 1 列 | <img src="../public/assets/icons/stat-treasureSense.png" width="40" alt="精英嗅觉"> | 精英嗅觉 | [`stat-treasureSense.png`](../public/assets/icons/stat-treasureSense.png) |
| 2 行 2 列 | <img src="../public/assets/icons/stat-comboBlast.png" width="40" alt="连击余震"> | 连击余震 | [`stat-comboBlast.png`](../public/assets/icons/stat-comboBlast.png) |
| 2 行 3 列 | <img src="../public/assets/icons/skill-hammer_smash.png" width="40" alt="巨锤重击"> | 巨锤重击 | [`skill-hammer_smash.png`](../public/assets/icons/skill-hammer_smash.png) |
| 2 行 4 列 | <img src="../public/assets/icons/skill-blade_storm.png" width="40" alt="无双剑刃风暴"> | 无双剑刃风暴 | [`skill-blade_storm.png`](../public/assets/icons/skill-blade_storm.png) |
| 3 行 1 列 | <img src="../public/assets/icons/skill-venom_dart.png" width="40" alt="瘟疫蔓延"> | 瘟疫蔓延 | [`skill-venom_dart.png`](../public/assets/icons/skill-venom_dart.png) |
| 3 行 2 列 | <img src="../public/assets/icons/skill-abyss_plague.png" width="40" alt="深渊蚀骨毒潮"> | 深渊蚀骨毒潮 | [`skill-abyss_plague.png`](../public/assets/icons/skill-abyss_plague.png) |
| 3 行 3 列 | <img src="../public/assets/icons/skill-thunder_array.png" width="40" alt="九霄天雷阵"> | 九霄天雷阵 | [`skill-thunder_array.png`](../public/assets/icons/skill-thunder_array.png) |
| 3 行 4 列 | <img src="../public/assets/icons/skill-zeus_judgment.png" width="40" alt="苍穹雷神裁决"> | 苍穹雷神裁决 | [`skill-zeus_judgment.png`](../public/assets/icons/skill-zeus_judgment.png) |
| 4 行 1 列 | <img src="../public/assets/icons/skill-ice_shard.png" width="40" alt="寒冰箭雨"> | 寒冰箭雨 | [`skill-ice_shard.png`](../public/assets/icons/skill-ice_shard.png) |
| 4 行 2 列 | <img src="../public/assets/icons/skill-absolute_zero.png" width="40" alt="绝对零度"> | 绝对零度 | [`skill-absolute_zero.png`](../public/assets/icons/skill-absolute_zero.png) |
| 4 行 3 列 | <img src="../public/assets/icons/skill-arcane_bolt.png" width="40" alt="奥术飞弹"> | 奥术飞弹 | [`skill-arcane_bolt.png`](../public/assets/icons/skill-arcane_bolt.png) |
| 4 行 4 列 | <img src="../public/assets/icons/skill-time_mirror.png" width="40" alt="时空镜像"> | 时空镜像 | [`skill-time_mirror.png`](../public/assets/icons/skill-time_mirror.png) |
| 5 行 1 列 | <img src="../public/assets/icons/skill-fire_ring.png" width="40" alt="爆裂火环"> | 爆裂火环 | [`skill-fire_ring.png`](../public/assets/icons/skill-fire_ring.png) |
| 5 行 2 列 | <img src="../public/assets/icons/skill-dragon_breath.png" width="40" alt="炎龙吐息"> | 炎龙吐息 | [`skill-dragon_breath.png`](../public/assets/icons/skill-dragon_breath.png) |
| 5 行 3 列 | <img src="../public/assets/icons/nav-adventure.png" width="40" alt="冒险"> | 冒险 | [`nav-adventure.png`](../public/assets/icons/nav-adventure.png) |
| 5 行 4 列 | <img src="../public/assets/icons/nav-summon.png" width="40" alt="召唤"> | 召唤 | [`nav-summon.png`](../public/assets/icons/nav-summon.png) |

## 02　同伴与导航

[打开原图](./art-sources/02-companions.png) · 生成文件 `exec-f9b5af35-759b-4fd0-bb17-7eb9bfdf8bcf.png`

| 原图行列 | 预览 | 名称或用途 | 成品文件 |
| --- | --- | --- | --- |
| 1 行 1 列 | <img src="../public/assets/icons/comp-phoenix_chick.png" width="40" alt="雷神金凤"> | 雷神金凤 | [`comp-phoenix_chick.png`](../public/assets/icons/comp-phoenix_chick.png) |
| 1 行 2 列 | <img src="../public/assets/icons/comp-sand_scorpion.png" width="40" alt="赤尾毒蝎"> | 赤尾毒蝎 | [`comp-sand_scorpion.png`](../public/assets/icons/comp-sand_scorpion.png) |
| 1 行 3 列 | <img src="../public/assets/icons/comp-jade_serpent.png" width="40" alt="翡翠灵蟒"> | 翡翠灵蟒 | [`comp-jade_serpent.png`](../public/assets/icons/comp-jade_serpent.png) |
| 1 行 4 列 | <img src="../public/assets/icons/comp-tadpole_scout.png" width="40" alt="泡泡蝌蚪"> | 泡泡蝌蚪 | [`comp-tadpole_scout.png`](../public/assets/icons/comp-tadpole_scout.png) |
| 2 行 1 列 | <img src="../public/assets/icons/comp-abyss_toad.png" width="40" alt="深海晶蟾"> | 深海晶蟾 | [`comp-abyss_toad.png`](../public/assets/icons/comp-abyss_toad.png) |
| 2 行 2 列 | <img src="../public/assets/icons/comp-forest_fox.png" width="40" alt="灵尾小狐"> | 灵尾小狐 | [`comp-forest_fox.png`](../public/assets/icons/comp-forest_fox.png) |
| 2 行 3 列 | <img src="../public/assets/icons/comp-frost_wolf.png" width="40" alt="霜牙战狼"> | 霜牙战狼 | [`comp-frost_wolf.png`](../public/assets/icons/comp-frost_wolf.png) |
| 2 行 4 列 | <img src="../public/assets/icons/comp-celestial_tiger.png" width="40" alt="白虎圣兽"> | 白虎圣兽 | [`comp-celestial_tiger.png`](../public/assets/icons/comp-celestial_tiger.png) |
| 3 行 1 列 | <img src="../public/assets/icons/comp-whelp_green.png" width="40" alt="幼绿龙崽"> | 幼绿龙崽 | [`comp-whelp_green.png`](../public/assets/icons/comp-whelp_green.png) |
| 3 行 2 列 | <img src="../public/assets/icons/comp-star_dragon.png" width="40" alt="星穹古龙"> | 星穹古龙 | [`comp-star_dragon.png`](../public/assets/icons/comp-star_dragon.png) |
| 3 行 3 列 | <img src="../public/assets/icons/comp-wisp_sprite.png" width="40" alt="萤火星灵"> | 萤火星灵 | [`comp-wisp_sprite.png`](../public/assets/icons/comp-wisp_sprite.png) |
| 3 行 4 列 | <img src="../public/assets/icons/comp-void_cat.png" width="40" alt="虚空灵猫"> | 虚空灵猫 | [`comp-void_cat.png`](../public/assets/icons/comp-void_cat.png) |
| 4 行 1 列 | <img src="../public/assets/icons/comp-chrono_spirit.png" width="40" alt="时序圣灵"> | 时序圣灵 | [`comp-chrono_spirit.png`](../public/assets/icons/comp-chrono_spirit.png) |
| 4 行 2 列 | <img src="../public/assets/icons/nav-stats.png" width="40" alt="属性"> | 属性 | [`nav-stats.png`](../public/assets/icons/nav-stats.png) |
| 4 行 3 列 | <img src="../public/assets/icons/nav-slimes.png" width="40" alt="史莱姆"> | 史莱姆 | [`nav-slimes.png`](../public/assets/icons/nav-slimes.png) |
| 4 行 4 列 | <img src="../public/assets/icons/nav-equip.png" width="40" alt="装备"> | 装备 | [`nav-equip.png`](../public/assets/icons/nav-equip.png) |

## 03　武器

[打开原图](./art-sources/03-weapons.png) · 生成文件 `exec-cbf75a45-d766-456c-9371-c206faf18f40.png`

| 原图行列 | 预览 | 名称或用途 | 成品文件 |
| --- | --- | --- | --- |
| 1 行 1 列 | <img src="../public/assets/icons/equip-wp_wood.png" width="40" alt="木质短棒"> | 木质短棒 | [`equip-wp_wood.png`](../public/assets/icons/equip-wp_wood.png) |
| 1 行 2 列 | <img src="../public/assets/icons/equip-wp_wood_crit.png" width="40" alt="尖刺弹弓"> | 尖刺弹弓 | [`equip-wp_wood_crit.png`](../public/assets/icons/equip-wp_wood_crit.png) |
| 1 行 3 列 | <img src="../public/assets/icons/equip-wp_wood_speed.png" width="40" alt="疾风树枝"> | 疾风树枝 | [`equip-wp_wood_speed.png`](../public/assets/icons/equip-wp_wood_speed.png) |
| 1 行 4 列 | <img src="../public/assets/icons/equip-wp_wood_skill.png" width="40" alt="学徒木杖"> | 学徒木杖 | [`equip-wp_wood_skill.png`](../public/assets/icons/equip-wp_wood_skill.png) |
| 2 行 1 列 | <img src="../public/assets/icons/equip-wp_copper.png" width="40" alt="青铜短剑"> | 青铜短剑 | [`equip-wp_copper.png`](../public/assets/icons/equip-wp_copper.png) |
| 2 行 2 列 | <img src="../public/assets/icons/equip-wp_copper_crit.png" width="40" alt="猎手匕首"> | 猎手匕首 | [`equip-wp_copper_crit.png`](../public/assets/icons/equip-wp_copper_crit.png) |
| 2 行 3 列 | <img src="../public/assets/icons/equip-wp_copper_speed.png" width="40" alt="青铜双刃"> | 青铜双刃 | [`equip-wp_copper_speed.png`](../public/assets/icons/equip-wp_copper_speed.png) |
| 2 行 4 列 | <img src="../public/assets/icons/equip-wp_copper_skill.png" width="40" alt="翠绿魔杖"> | 翠绿魔杖 | [`equip-wp_copper_skill.png`](../public/assets/icons/equip-wp_copper_skill.png) |
| 3 行 1 列 | <img src="../public/assets/icons/equip-wp_iron.png" width="40" alt="寒铁战斧"> | 寒铁战斧 | [`equip-wp_iron.png`](../public/assets/icons/equip-wp_iron.png) |
| 3 行 2 列 | <img src="../public/assets/icons/equip-wp_iron_crit.png" width="40" alt="秘银刺剑"> | 秘银刺剑 | [`equip-wp_iron_crit.png`](../public/assets/icons/equip-wp_iron_crit.png) |
| 3 行 3 列 | <img src="../public/assets/icons/equip-wp_iron_speed.png" width="40" alt="疾风回旋刃"> | 疾风回旋刃 | [`equip-wp_iron_speed.png`](../public/assets/icons/equip-wp_iron_speed.png) |
| 3 行 4 列 | <img src="../public/assets/icons/equip-wp_iron_skill.png" width="40" alt="冰霜权杖"> | 冰霜权杖 | [`equip-wp_iron_skill.png`](../public/assets/icons/equip-wp_iron_skill.png) |
| 4 行 1 列 | <img src="../public/assets/icons/equip-wp_crystal.png" width="40" alt="紫晶法杖"> | 紫晶法杖 | [`equip-wp_crystal.png`](../public/assets/icons/equip-wp_crystal.png) |
| 4 行 2 列 | <img src="../public/assets/icons/equip-wp_crystal_heavy.png" width="40" alt="黑曜重锤"> | 黑曜重锤 | [`equip-wp_crystal_heavy.png`](../public/assets/icons/equip-wp_crystal_heavy.png) |
| 4 行 3 列 | <img src="../public/assets/icons/equip-wp_crystal_crit.png" width="40" alt="暗影毒针"> | 暗影毒针 | [`equip-wp_crystal_crit.png`](../public/assets/icons/equip-wp_crystal_crit.png) |
| 4 行 4 列 | <img src="../public/assets/icons/equip-wp_crystal_speed.png" width="40" alt="寒冰飞刃"> | 寒冰飞刃 | [`equip-wp_crystal_speed.png`](../public/assets/icons/equip-wp_crystal_speed.png) |
| 5 行 1 列 | <img src="../public/assets/icons/equip-wp_flame.png" width="40" alt="烈焰巨剑"> | 烈焰巨剑 | [`equip-wp_flame.png`](../public/assets/icons/equip-wp_flame.png) |
| 5 行 2 列 | <img src="../public/assets/icons/equip-wp_flame_crit.png" width="40" alt="雷霆长弓"> | 雷霆长弓 | [`equip-wp_flame_crit.png`](../public/assets/icons/equip-wp_flame_crit.png) |
| 5 行 3 列 | <img src="../public/assets/icons/equip-wp_flame_speed.png" width="40" alt="黄金回旋镖"> | 黄金回旋镖 | [`equip-wp_flame_speed.png`](../public/assets/icons/equip-wp_flame_speed.png) |
| 5 行 4 列 | <img src="../public/assets/icons/equip-wp_flame_skill.png" width="40" alt="圣光激光杖"> | 圣光激光杖 | [`equip-wp_flame_skill.png`](../public/assets/icons/equip-wp_flame_skill.png) |
| 6 行 1 列 | <img src="../public/assets/icons/equip-wp_dragon.png" width="40" alt="屠龙圣枪"> | 屠龙圣枪 | [`equip-wp_dragon.png`](../public/assets/icons/equip-wp_dragon.png) |
| 6 行 2 列 | <img src="../public/assets/icons/equip-wp_dragon_crit.png" width="40" alt="血月镰刀"> | 血月镰刀 | [`equip-wp_dragon_crit.png`](../public/assets/icons/equip-wp_dragon_crit.png) |
| 6 行 3 列 | <img src="../public/assets/icons/equip-wp_dragon_speed.png" width="40" alt="暗影裂空刃"> | 暗影裂空刃 | [`equip-wp_dragon_speed.png`](../public/assets/icons/equip-wp_dragon_speed.png) |
| 6 行 4 列 | <img src="../public/assets/icons/equip-wp_dragon_skill.png" width="40" alt="炎魔陨星杖"> | 炎魔陨星杖 | [`equip-wp_dragon_skill.png`](../public/assets/icons/equip-wp_dragon_skill.png) |
| 7 行 1 列 | <img src="../public/assets/icons/equip-wp_exotic.png" width="40" alt="星辰裁决"> | 星辰裁决 | [`equip-wp_exotic.png`](../public/assets/icons/equip-wp_exotic.png) |
| 7 行 2 列 | <img src="../public/assets/icons/equip-wp_exotic_crit.png" width="40" alt="永恒诛神剑"> | 永恒诛神剑 | [`equip-wp_exotic_crit.png`](../public/assets/icons/equip-wp_exotic_crit.png) |
| 7 行 3 列 | <img src="../public/assets/icons/equip-wp_exotic_speed.png" width="40" alt="光年疾风枪"> | 光年疾风枪 | [`equip-wp_exotic_speed.png`](../public/assets/icons/equip-wp_exotic_speed.png) |
| 7 行 4 列 | <img src="../public/assets/icons/equip-wp_exotic_skill.png" width="40" alt="创世射线仪"> | 创世射线仪 | [`equip-wp_exotic_skill.png`](../public/assets/icons/equip-wp_exotic_skill.png) |

## 04　防具

[打开原图](./art-sources/04-armor.png) · 生成文件 `exec-d4180e1a-51e6-4f1d-b8fa-7a2e05f7494a.png`

| 原图行列 | 预览 | 名称或用途 | 成品文件 |
| --- | --- | --- | --- |
| 1 行 1 列 | <img src="../public/assets/icons/equip-ar_leaf.png" width="40" alt="树叶披风"> | 树叶披风 | [`equip-ar_leaf.png`](../public/assets/icons/equip-ar_leaf.png) |
| 1 行 2 列 | <img src="../public/assets/icons/equip-ar_leaf_crit.png" width="40" alt="草编护腕"> | 草编护腕 | [`equip-ar_leaf_crit.png`](../public/assets/icons/equip-ar_leaf_crit.png) |
| 1 行 3 列 | <img src="../public/assets/icons/equip-ar_leaf_speed.png" width="40" alt="轻羽绑腿"> | 轻羽绑腿 | [`equip-ar_leaf_speed.png`](../public/assets/icons/equip-ar_leaf_speed.png) |
| 1 行 4 列 | <img src="../public/assets/icons/equip-ar_leaf_skill.png" width="40" alt="布艺兜帽"> | 布艺兜帽 | [`equip-ar_leaf_skill.png`](../public/assets/icons/equip-ar_leaf_skill.png) |
| 2 行 1 列 | <img src="../public/assets/icons/equip-ar_leather.png" width="40" alt="硬皮护盾"> | 硬皮护盾 | [`equip-ar_leather.png`](../public/assets/icons/equip-ar_leather.png) |
| 2 行 2 列 | <img src="../public/assets/icons/equip-ar_leather_crit.png" width="40" alt="猎豹皮甲"> | 猎豹皮甲 | [`equip-ar_leather_crit.png`](../public/assets/icons/equip-ar_leather_crit.png) |
| 2 行 3 列 | <img src="../public/assets/icons/equip-ar_leather_speed.png" width="40" alt="疾风皮靴"> | 疾风皮靴 | [`equip-ar_leather_speed.png`](../public/assets/icons/equip-ar_leather_speed.png) |
| 2 行 4 列 | <img src="../public/assets/icons/equip-ar_leather_skill.png" width="40" alt="学徒法袍"> | 学徒法袍 | [`equip-ar_leather_skill.png`](../public/assets/icons/equip-ar_leather_skill.png) |
| 3 行 1 列 | <img src="../public/assets/icons/equip-ar_steel.png" width="40" alt="精钢圆盾"> | 精钢圆盾 | [`equip-ar_steel.png`](../public/assets/icons/equip-ar_steel.png) |
| 3 行 2 列 | <img src="../public/assets/icons/equip-ar_steel_crit.png" width="40" alt="秘银轻甲"> | 秘银轻甲 | [`equip-ar_steel_crit.png`](../public/assets/icons/equip-ar_steel_crit.png) |
| 3 行 3 列 | <img src="../public/assets/icons/equip-ar_steel_speed.png" width="40" alt="风行斗篷"> | 风行斗篷 | [`equip-ar_steel_speed.png`](../public/assets/icons/equip-ar_steel_speed.png) |
| 3 行 4 列 | <img src="../public/assets/icons/equip-ar_steel_skill.png" width="40" alt="寒冰法衣"> | 寒冰法衣 | [`equip-ar_steel_skill.png`](../public/assets/icons/equip-ar_steel_skill.png) |
| 4 行 1 列 | <img src="../public/assets/icons/equip-ar_rune.png" width="40" alt="符文战甲"> | 符文战甲 | [`equip-ar_rune.png`](../public/assets/icons/equip-ar_rune.png) |
| 4 行 2 列 | <img src="../public/assets/icons/equip-ar_rune_heavy.png" width="40" alt="黑曜重盾"> | 黑曜重盾 | [`equip-ar_rune_heavy.png`](../public/assets/icons/equip-ar_rune_heavy.png) |
| 4 行 3 列 | <img src="../public/assets/icons/equip-ar_rune_crit.png" width="40" alt="暗影刺客衣"> | 暗影刺客衣 | [`equip-ar_rune_crit.png`](../public/assets/icons/equip-ar_rune_crit.png) |
| 4 行 4 列 | <img src="../public/assets/icons/equip-ar_rune_speed.png" width="40" alt="冰晶轻羽甲"> | 冰晶轻羽甲 | [`equip-ar_rune_speed.png`](../public/assets/icons/equip-ar_rune_speed.png) |
| 5 行 1 列 | <img src="../public/assets/icons/equip-ar_gold.png" width="40" alt="圣光金甲"> | 圣光金甲 | [`equip-ar_gold.png`](../public/assets/icons/equip-ar_gold.png) |
| 5 行 2 列 | <img src="../public/assets/icons/equip-ar_gold_crit.png" width="40" alt="雷霆猎装"> | 雷霆猎装 | [`equip-ar_gold_crit.png`](../public/assets/icons/equip-ar_gold_crit.png) |
| 5 行 3 列 | <img src="../public/assets/icons/equip-ar_gold_speed.png" width="40" alt="流金风衣"> | 流金风衣 | [`equip-ar_gold_speed.png`](../public/assets/icons/equip-ar_gold_speed.png) |
| 5 行 4 列 | <img src="../public/assets/icons/equip-ar_gold_skill.png" width="40" alt="星辉大魔袍"> | 星辉大魔袍 | [`equip-ar_gold_skill.png`](../public/assets/icons/equip-ar_gold_skill.png) |
| 6 行 1 列 | <img src="../public/assets/icons/equip-ar_phoenix.png" width="40" alt="不死鸟壁垒"> | 不死鸟壁垒 | [`equip-ar_phoenix.png`](../public/assets/icons/equip-ar_phoenix.png) |
| 6 行 2 列 | <img src="../public/assets/icons/equip-ar_phoenix_crit.png" width="40" alt="血月战衣"> | 血月战衣 | [`equip-ar_phoenix_crit.png`](../public/assets/icons/equip-ar_phoenix_crit.png) |
| 6 行 3 列 | <img src="../public/assets/icons/equip-ar_phoenix_speed.png" width="40" alt="裂空影甲"> | 裂空影甲 | [`equip-ar_phoenix_speed.png`](../public/assets/icons/equip-ar_phoenix_speed.png) |
| 6 行 4 列 | <img src="../public/assets/icons/equip-ar_phoenix_skill.png" width="40" alt="炎魔护心镜"> | 炎魔护心镜 | [`equip-ar_phoenix_skill.png`](../public/assets/icons/equip-ar_phoenix_skill.png) |
| 7 行 1 列 | <img src="../public/assets/icons/equip-ar_exotic.png" width="40" alt="创世神盾"> | 创世神盾 | [`equip-ar_exotic.png`](../public/assets/icons/equip-ar_exotic.png) |
| 7 行 2 列 | <img src="../public/assets/icons/equip-ar_exotic_crit.png" width="40" alt="永恒修罗甲"> | 永恒修罗甲 | [`equip-ar_exotic_crit.png`](../public/assets/icons/equip-ar_exotic_crit.png) |
| 7 行 3 列 | <img src="../public/assets/icons/equip-ar_exotic_speed.png" width="40" alt="光年流光甲"> | 光年流光甲 | [`equip-ar_exotic_speed.png`](../public/assets/icons/equip-ar_exotic_speed.png) |
| 7 行 4 列 | <img src="../public/assets/icons/equip-ar_exotic_skill.png" width="40" alt="星界真理袍"> | 星界真理袍 | [`equip-ar_exotic_skill.png`](../public/assets/icons/equip-ar_exotic_skill.png) |

## 05　战斗界面

[打开原图](./art-sources/05-hud.png) · 生成文件 `exec-36dcfa90-0933-4abc-806f-f5c6d9c25b1e.png`

| 原图行列 | 预览 | 名称或用途 | 成品文件 |
| --- | --- | --- | --- |
| 1 行 1 列 | <img src="../public/assets/icons/hud-coin.png" width="40" alt="金币余额"> | 金币余额 | [`hud-coin.png`](../public/assets/icons/hud-coin.png) |
| 1 行 2 列 | <img src="../public/assets/icons/hud-gem.png" width="40" alt="钻石余额与任务奖励"> | 钻石余额与任务奖励 | [`hud-gem.png`](../public/assets/icons/hud-gem.png) |
| 1 行 3 列 | <img src="../public/assets/icons/hud-shop.png" width="40" alt="商城入口"> | 商城入口 | [`hud-shop.png`](../public/assets/icons/hud-shop.png) |
| 2 行 1 列 | <img src="../public/assets/icons/hud-settings.png" width="40" alt="设置"> | 设置 | [`hud-settings.png`](../public/assets/icons/hud-settings.png) |
| 2 行 2 列 | <img src="../public/assets/icons/hud-trophy.png" width="40" alt="任务奖杯"> | 任务奖杯 | [`hud-trophy.png`](../public/assets/icons/hud-trophy.png) |
| 2 行 3 列 | <img src="../public/assets/icons/hud-speed.png" width="40" alt="战斗倍速"> | 战斗倍速 | [`hud-speed.png`](../public/assets/icons/hud-speed.png) |
| 3 行 1 列 | <img src="../public/assets/icons/hud-atk.png" width="40" alt="狂怒祝福"> | 狂怒祝福 | [`hud-atk.png`](../public/assets/icons/hud-atk.png) |
| 3 行 2 列 | <img src="../public/assets/icons/hud-gold.png" width="40" alt="财富祝福"> | 财富祝福 | [`hud-gold.png`](../public/assets/icons/hud-gold.png) |
| 3 行 3 列 | <img src="../public/assets/icons/hud-aspd.png" width="40" alt="疾风祝福"> | 疾风祝福 | [`hud-aspd.png`](../public/assets/icons/hud-aspd.png) |

## 06　军团头像与副本

[打开原图](./art-sources/06-slimes-dungeons.png) · 生成文件 `exec-7107d406-a71f-46e2-97ef-638a36d5d095.png`

| 原图行列 | 预览 | 名称或用途 | 成品文件 |
| --- | --- | --- | --- |
| 1 行 1 列 | <img src="../public/assets/icons/slime-emerald.png" width="40" alt="翡翠史莱姆"> | 翡翠史莱姆 | [`slime-emerald.png`](../public/assets/icons/slime-emerald.png) |
| 1 行 2 列 | <img src="../public/assets/icons/slime-flame.png" width="40" alt="烈焰史莱姆"> | 烈焰史莱姆 | [`slime-flame.png`](../public/assets/icons/slime-flame.png) |
| 1 行 3 列 | <img src="../public/assets/icons/slime-frost.png" width="40" alt="寒冰史莱姆"> | 寒冰史莱姆 | [`slime-frost.png`](../public/assets/icons/slime-frost.png) |
| 2 行 1 列 | <img src="../public/assets/icons/slime-thunder.png" width="40" alt="雷霆史莱姆"> | 雷霆史莱姆 | [`slime-thunder.png`](../public/assets/icons/slime-thunder.png) |
| 2 行 2 列 | <img src="../public/assets/icons/slime-shadow.png" width="40" alt="暗影王者"> | 暗影王者 | [`slime-shadow.png`](../public/assets/icons/slime-shadow.png) |
| 2 行 3 列 | <img src="../public/assets/icons/dungeon-boss_rush.png" width="40" alt="首领讨伐"> | 首领讨伐 | [`dungeon-boss_rush.png`](../public/assets/icons/dungeon-boss_rush.png) |
| 3 行 1 列 | <img src="../public/assets/icons/dungeon-gold_rush.png" width="40" alt="金币矿洞"> | 金币矿洞 | [`dungeon-gold_rush.png`](../public/assets/icons/dungeon-gold_rush.png) |
| 3 行 2 列 | <img src="../public/assets/icons/dungeon-village_raid.png" width="40" alt="村庄突袭"> | 村庄突袭 | [`dungeon-village_raid.png`](../public/assets/icons/dungeon-village_raid.png) |
| 3 行 3 列 | <img src="../public/assets/icons/dungeon-dwarven_king.png" width="40" alt="矮人王挑战"> | 矮人王挑战 | [`dungeon-dwarven_king.png`](../public/assets/icons/dungeon-dwarven_king.png) |

## 07　技能

原始文件 `exec-830f5a51-7891-4b99-8c92-c270a0a015ca.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![盾击震荡](../public/assets/icons/skill-shield_bash.png)<br>[盾击震荡](../public/assets/icons/skill-shield_bash.png) | ![音速斩击](../public/assets/icons/skill-sonic_slash.png)<br>[音速斩击](../public/assets/icons/skill-sonic_slash.png) | ![泰坦裂地斩](../public/assets/icons/skill-titan_cleave.png)<br>[泰坦裂地斩](../public/assets/icons/skill-titan_cleave.png) |
| ![枯萎孢子](../public/assets/icons/skill-blight_spore.png)<br>[枯萎孢子](../public/assets/icons/skill-blight_spore.png) | ![腐蚀酸雨](../public/assets/icons/skill-acid_rain.png)<br>[腐蚀酸雨](../public/assets/icons/skill-acid_rain.png) | ![深渊瘴气](../public/assets/icons/skill-abyss_miasma.png)<br>[深渊瘴气](../public/assets/icons/skill-abyss_miasma.png) |
| ![电弧法球](../public/assets/icons/skill-spark_orb.png)<br>[电弧法球](../public/assets/icons/skill-spark_orb.png) | ![等离子新星](../public/assets/icons/skill-plasma_nova.png)<br>[等离子新星](../public/assets/icons/skill-plasma_nova.png) | ![苍穹神罚](../public/assets/icons/skill-sky_judgement.png)<br>[苍穹神罚](../public/assets/icons/skill-sky_judgement.png) |

## 08　技能

原始文件 `exec-bd621c93-e0f1-4a5c-9b08-05f974ed100c.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![寒冰箭雨](../public/assets/icons/skill-frost_arrow.png)<br>[寒冰箭雨](../public/assets/icons/skill-frost_arrow.png) | ![冰川突刺](../public/assets/icons/skill-glacier_spike.png)<br>[冰川突刺](../public/assets/icons/skill-glacier_spike.png) | ![永冬降临](../public/assets/icons/skill-eternal_winter.png)<br>[永冬降临](../public/assets/icons/skill-eternal_winter.png) |
| ![符文飞弹](../public/assets/icons/skill-rune_missile.png)<br>[符文飞弹](../public/assets/icons/skill-rune_missile.png) | ![虚空裂隙](../public/assets/icons/skill-void_rift.png)<br>[虚空裂隙](../public/assets/icons/skill-void_rift.png) | ![星界奇点](../public/assets/icons/skill-starlight_singularity.png)<br>[星界奇点](../public/assets/icons/skill-starlight_singularity.png) |
| ![火星溅射](../public/assets/icons/skill-ember_spark.png)<br>[火星溅射](../public/assets/icons/skill-ember_spark.png) | ![烈焰火柱](../public/assets/icons/skill-flame_pillar.png)<br>[烈焰火柱](../public/assets/icons/skill-flame_pillar.png) | ![恒星耀斑](../public/assets/icons/skill-solar_flare.png)<br>[恒星耀斑](../public/assets/icons/skill-solar_flare.png) |

## 09　同伴

原始文件 `exec-0dc64208-a351-41e5-8281-55e74c882225.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![疾风麻雀](../public/assets/icons/comp-sparrow.png)<br>[疾风麻雀](../public/assets/icons/comp-sparrow.png) | ![苍穹猎隼](../public/assets/icons/comp-falcon.png)<br>[苍穹猎隼](../public/assets/icons/comp-falcon.png) | ![黄金狮鹫](../public/assets/icons/comp-griffin.png)<br>[黄金狮鹫](../public/assets/icons/comp-griffin.png) |
| ![暗影壁虎](../public/assets/icons/comp-gecko.png)<br>[暗影壁虎](../public/assets/icons/comp-gecko.png) | ![剧毒眼镜蛇](../public/assets/icons/comp-cobra.png)<br>[剧毒眼镜蛇](../public/assets/icons/comp-cobra.png) | ![深渊蛇怪](../public/assets/icons/comp-basilisk.png)<br>[深渊蛇怪](../public/assets/icons/comp-basilisk.png) |
| ![泡泡蝌蚪](../public/assets/icons/comp-tadpole.png)<br>[泡泡蝌蚪](../public/assets/icons/comp-tadpole.png) | ![六角蝾螈](../public/assets/icons/comp-axolotl.png)<br>[六角蝾螈](../public/assets/icons/comp-axolotl.png) | ![深海幼蛸](../public/assets/icons/comp-kraken_jr.png)<br>[深海幼蛸](../public/assets/icons/comp-kraken_jr.png) |

## 10　同伴

原始文件 `exec-cdf44a50-3c10-4782-81a0-dd8894223148.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![灵火幼狐](../public/assets/icons/comp-fox_cub.png)<br>[灵火幼狐](../public/assets/icons/comp-fox_cub.png) | ![啸风白虎](../public/assets/icons/comp-white_tiger.png)<br>[啸风白虎](../public/assets/icons/comp-white_tiger.png) | ![天狼星兽](../public/assets/icons/comp-celestial_wolf.png)<br>[天狼星兽](../public/assets/icons/comp-celestial_wolf.png) |
| ![火苗幼龙](../public/assets/icons/comp-whelp.png)<br>[火苗幼龙](../public/assets/icons/comp-whelp.png) | ![霜翼亚龙](../public/assets/icons/comp-frost_wyrm.png)<br>[霜翼亚龙](../public/assets/icons/comp-frost_wyrm.png) | ![翡翠古龙](../public/assets/icons/comp-emerald_dragon.png)<br>[翡翠古龙](../public/assets/icons/comp-emerald_dragon.png) |
| ![微光小精灵](../public/assets/icons/comp-wisp.png)<br>[微光小精灵](../public/assets/icons/comp-wisp.png) | ![月影仙灵](../public/assets/icons/comp-moon_fairy.png)<br>[月影仙灵](../public/assets/icons/comp-moon_fairy.png) | ![星界幻灵](../public/assets/icons/comp-astral_mage.png)<br>[星界幻灵](../public/assets/icons/comp-astral_mage.png) |

## 11　史莱姆头像

原始文件 `exec-d95c9edb-3110-416d-a23b-3fba504220eb.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![沼泽毒液](../public/assets/icons/slime-venom.png)<br>[沼泽毒液](../public/assets/icons/slime-venom.png) | ![岩石守卫](../public/assets/icons/slime-stone.png)<br>[岩石守卫](../public/assets/icons/slime-stone.png) | ![清风嫩芽](../public/assets/icons/slime-sprout.png)<br>[清风嫩芽](../public/assets/icons/slime-sprout.png) |
| ![圣光牧师](../public/assets/icons/slime-priest.png)<br>[圣光牧师](../public/assets/icons/slime-priest.png) | ![矿工铁镐](../public/assets/icons/slime-miner.png)<br>[矿工铁镐](../public/assets/icons/slime-miner.png) | ![暗夜蝙蝠](../public/assets/icons/slime-bat.png)<br>[暗夜蝙蝠](../public/assets/icons/slime-bat.png) |
| ![蜜糖布丁](../public/assets/icons/slime-pudding.png)<br>[蜜糖布丁](../public/assets/icons/slime-pudding.png) | ![发条机甲](../public/assets/icons/slime-mech.png)<br>[发条机甲](../public/assets/icons/slime-mech.png) | ![炼金富豪](../public/assets/icons/slime-alchemist.png)<br>[炼金富豪](../public/assets/icons/slime-alchemist.png) |

## 12　史莱姆头像

原始文件 `exec-083b94d5-9332-4bd2-9165-a1f8e4b07f2c.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![樱花剑豪](../public/assets/icons/slime-sakura.png)<br>[樱花剑豪](../public/assets/icons/slime-sakura.png) | ![深海人鱼](../public/assets/icons/slime-mermaid.png)<br>[深海人鱼](../public/assets/icons/slime-mermaid.png) | ![幽灵船长](../public/assets/icons/slime-captain.png)<br>[幽灵船长](../public/assets/icons/slime-captain.png) |
| ![赤焰龙裔](../public/assets/icons/slime-dragonkin.png)<br>[赤焰龙裔](../public/assets/icons/slime-dragonkin.png) | ![极光女神](../public/assets/icons/slime-aurora.png)<br>[极光女神](../public/assets/icons/slime-aurora.png) | ![星界大魔导](../public/assets/icons/slime-archmage.png)<br>[星界大魔导](../public/assets/icons/slime-archmage.png) |
| ![时间旅者](../public/assets/icons/slime-traveler.png)<br>[时间旅者](../public/assets/icons/slime-traveler.png) | ![绯红女武神](../public/assets/icons/slime-valkyrie.png)<br>[绯红女武神](../public/assets/icons/slime-valkyrie.png) | ![万象共鸣体](../public/assets/icons/slime-echo.png)<br>[万象共鸣体](../public/assets/icons/slime-echo.png) |

## 13　创世星灵与副本

原始文件 `exec-8f1c9843-5380-406a-9af8-ff5d8f60bc51.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![创世星灵](../public/assets/icons/slime-genesis.png)<br>[创世星灵](../public/assets/icons/slime-genesis.png) | ![符文秘境](../public/assets/icons/dungeon-rune_secret.png)<br>[符文秘境](../public/assets/icons/dungeon-rune_secret.png) | ![萌宠乐园](../public/assets/icons/dungeon-pet_paradise.png)<br>[萌宠乐园](../public/assets/icons/dungeon-pet_paradise.png) |

## 03a　财富、面具与项链

原始文件 `exec-9fa8b200-7bb7-413c-aa16-9aa3873178d9.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![古代金币](../public/assets/icons/rel_coin_atk.png)<br>[古代金币](../public/assets/icons/rel_coin_atk.png) | ![黄金软垫](../public/assets/icons/rel_coin_gold.png)<br>[黄金软垫](../public/assets/icons/rel_coin_gold.png) | ![幸运骰子](../public/assets/icons/rel_coin_dice.png)<br>[幸运骰子](../public/assets/icons/rel_coin_dice.png) |
| ![史莱姆面具](../public/assets/icons/rel_mask_skill.png)<br>[史莱姆面具](../public/assets/icons/rel_mask_skill.png) | ![狂战面具](../public/assets/icons/rel_mask_crit.png)<br>[狂战面具](../public/assets/icons/rel_mask_crit.png) | ![幻影假面](../public/assets/icons/rel_mask_phantom.png)<br>[幻影假面](../public/assets/icons/rel_mask_phantom.png) |
| ![翡翠护符](../public/assets/icons/rel_neck_hp.png)<br>[翡翠护符](../public/assets/icons/rel_neck_hp.png) | ![红宝石项链](../public/assets/icons/rel_neck_aspd.png)<br>[红宝石项链](../public/assets/icons/rel_neck_aspd.png) | ![鲜血吊坠](../public/assets/icons/rel_neck_blood.png)<br>[鲜血吊坠](../public/assets/icons/rel_neck_blood.png) |

## 03b　羽毛、书籍与雕像

原始文件 `exec-06ec3b59-b0ee-48a9-bcd6-f0dec539d099.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![天使之羽](../public/assets/icons/rel_feath_comp.png)<br>[天使之羽](../public/assets/icons/rel_feath_comp.png) | ![疾风圣羽](../public/assets/icons/rel_feath_crit.png)<br>[疾风圣羽](../public/assets/icons/rel_feath_crit.png) | ![雷鸟尾羽](../public/assets/icons/rel_feath_thunder.png)<br>[雷鸟尾羽](../public/assets/icons/rel_feath_thunder.png) |
| ![学者笔记](../public/assets/icons/rel_book_atk.png)<br>[学者笔记](../public/assets/icons/rel_book_atk.png) | ![禁忌魔典](../public/assets/icons/rel_book_boss.png)<br>[禁忌魔典](../public/assets/icons/rel_book_boss.png) | ![元素法典](../public/assets/icons/rel_book_element.png)<br>[元素法典](../public/assets/icons/rel_book_element.png) |
| ![小鸡雕像](../public/assets/icons/rel_stat_comp.png)<br>[小鸡雕像](../public/assets/icons/rel_stat_comp.png) | ![巨龙雕像](../public/assets/icons/rel_stat_skill.png)<br>[巨龙雕像](../public/assets/icons/rel_stat_skill.png) | ![史莱姆神像](../public/assets/icons/rel_stat_slime.png)<br>[史莱姆神像](../public/assets/icons/rel_stat_slime.png) |

## 03c　圣杯与村落建筑

原始文件 `exec-504e2534-03b1-49c3-8bc7-0d713efb9b1a.png`

| 第一列 | 第二列 | 第三列 |
| --- | --- | --- |
| ![烈焰圣杯](../public/assets/icons/rel_chal_atk.png)<br>[烈焰圣杯](../public/assets/icons/rel_chal_atk.png) | ![创世圣杯](../public/assets/icons/rel_chal_gold.png)<br>[创世圣杯](../public/assets/icons/rel_chal_gold.png) | ![裁决圣杯](../public/assets/icons/rel_chal_judge.png)<br>[裁决圣杯](../public/assets/icons/rel_chal_judge.png) |
| ![果冻工坊](../public/assets/icons/b_workshop.png)<br>[果冻工坊](../public/assets/icons/b_workshop.png) | ![符文矿场](../public/assets/icons/b_altar.png)<br>[符文矿场](../public/assets/icons/b_altar.png) | ![战利品宝库](../public/assets/icons/b_vault.png)<br>[战利品宝库](../public/assets/icons/b_vault.png) |

## 03d　科研

原始文件 `exec-07635071-cd51-4778-b166-fe496ae286c7.png`

| 第一列 | 第二列 | 第三列 | 第四列 |
| --- | --- | --- | --- |
| ![果冻压缩术](../public/assets/icons/res_atk.png)<br>[果冻压缩术](../public/assets/icons/res_atk.png) | ![弹性护膜](../public/assets/icons/res_hp.png)<br>[弹性护膜](../public/assets/icons/res_hp.png) | ![炼金提纯](../public/assets/icons/res_gold.png)<br>[炼金提纯](../public/assets/icons/res_gold.png) | ![神经加速](../public/assets/icons/res_aspd.png)<br>[神经加速](../public/assets/icons/res_aspd.png) |
| ![弱点洞察](../public/assets/icons/res_crit.png)<br>[弱点洞察](../public/assets/icons/res_crit.png) | ![奥术增幅](../public/assets/icons/res_skill.png)<br>[奥术增幅](../public/assets/icons/res_skill.png) | ![羁绊训练](../public/assets/icons/res_comp.png)<br>[羁绊训练](../public/assets/icons/res_comp.png) | ![屠王策略](../public/assets/icons/res_boss.png)<br>[屠王策略](../public/assets/icons/res_boss.png) |

## 04a　同伴战斗形象（一）

原始文件 `exec-c3980e9e-83b6-4579-82d3-4cb37b2ffd12.png`

| 第一列 | 第二列 | 第三列 | 第四列 |
| --- | --- | --- | --- |
| ![疾风麻雀](../public/assets/comp-sparrow.png)<br>[疾风麻雀](../public/assets/comp-sparrow.png) | ![苍穹猎隼](../public/assets/comp-falcon.png)<br>[苍穹猎隼](../public/assets/comp-falcon.png) | ![雷神金凤](../public/assets/comp-phoenix_chick.png)<br>[雷神金凤](../public/assets/comp-phoenix_chick.png) | ![黄金狮鹫](../public/assets/comp-griffin.png)<br>[黄金狮鹫](../public/assets/comp-griffin.png) |
| ![暗影壁虎](../public/assets/comp-gecko.png)<br>[暗影壁虎](../public/assets/comp-gecko.png) | ![赤尾毒蝎](../public/assets/comp-sand_scorpion.png)<br>[赤尾毒蝎](../public/assets/comp-sand_scorpion.png) | ![翡翠灵蟒](../public/assets/comp-jade_serpent.png)<br>[翡翠灵蟒](../public/assets/comp-jade_serpent.png) | ![剧毒眼镜蛇](../public/assets/comp-cobra.png)<br>[剧毒眼镜蛇](../public/assets/comp-cobra.png) |
| ![深渊蛇怪](../public/assets/comp-basilisk.png)<br>[深渊蛇怪](../public/assets/comp-basilisk.png) | ![泡泡蝌蚪](../public/assets/comp-tadpole.png)<br>[泡泡蝌蚪](../public/assets/comp-tadpole.png) | ![泡泡蝌蚪](../public/assets/comp-tadpole_scout.png)<br>[泡泡蝌蚪](../public/assets/comp-tadpole_scout.png) | ![六角蝾螈](../public/assets/comp-axolotl.png)<br>[六角蝾螈](../public/assets/comp-axolotl.png) |
| ![深海晶蟾](../public/assets/comp-abyss_toad.png)<br>[深海晶蟾](../public/assets/comp-abyss_toad.png) | ![深海幼蛸](../public/assets/comp-kraken_jr.png)<br>[深海幼蛸](../public/assets/comp-kraken_jr.png) | ![微光小精灵](../public/assets/comp-wisp.png)<br>[微光小精灵](../public/assets/comp-wisp.png) | ![萤火星灵](../public/assets/comp-wisp_sprite.png)<br>[萤火星灵](../public/assets/comp-wisp_sprite.png) |

## 04b　同伴战斗形象（二）

原始文件 `exec-abc5d4a3-1d61-413d-8561-b585700a12e9.png`

| 第一列 | 第二列 | 第三列 | 第四列 |
| --- | --- | --- | --- |
| ![灵尾小狐](../public/assets/comp-forest_fox.png)<br>[灵尾小狐](../public/assets/comp-forest_fox.png) | ![灵火幼狐](../public/assets/comp-fox_cub.png)<br>[灵火幼狐](../public/assets/comp-fox_cub.png) | ![霜牙战狼](../public/assets/comp-frost_wolf.png)<br>[霜牙战狼](../public/assets/comp-frost_wolf.png) | ![天狼星兽](../public/assets/comp-celestial_wolf.png)<br>[天狼星兽](../public/assets/comp-celestial_wolf.png) |
| ![啸风白虎](../public/assets/comp-white_tiger.png)<br>[啸风白虎](../public/assets/comp-white_tiger.png) | ![白虎圣兽](../public/assets/comp-celestial_tiger.png)<br>[白虎圣兽](../public/assets/comp-celestial_tiger.png) | ![虚空灵猫](../public/assets/comp-void_cat.png)<br>[虚空灵猫](../public/assets/comp-void_cat.png) | ![幼绿龙崽](../public/assets/comp-whelp_green.png)<br>[幼绿龙崽](../public/assets/comp-whelp_green.png) |
| ![火苗幼龙](../public/assets/comp-whelp.png)<br>[火苗幼龙](../public/assets/comp-whelp.png) | ![霜翼亚龙](../public/assets/comp-frost_wyrm.png)<br>[霜翼亚龙](../public/assets/comp-frost_wyrm.png) | ![星穹古龙](../public/assets/comp-star_dragon.png)<br>[星穹古龙](../public/assets/comp-star_dragon.png) | ![翡翠古龙](../public/assets/comp-emerald_dragon.png)<br>[翡翠古龙](../public/assets/comp-emerald_dragon.png) |
| ![月影仙灵](../public/assets/comp-moon_fairy.png)<br>[月影仙灵](../public/assets/comp-moon_fairy.png) | ![时序圣灵](../public/assets/comp-chrono_spirit.png)<br>[时序圣灵](../public/assets/comp-chrono_spirit.png) | ![星界幻灵](../public/assets/comp-astral_mage.png)<br>[星界幻灵](../public/assets/comp-astral_mage.png) | — |

## 补图 05　主战与场景

[透明原图](./art-sources/batch05-battle.png)按角色表顺序排列，共 23 张独立战斗图。下图每组从左到右为头像、战斗图、42 像素缩图及剪影，底部为三个场景的横向拼接。翡翠沿用旧战斗图，来源待核实。

![主战对照与场景拼接](./art-sources/batch05-review.png)

| 资源 ID | 成品 | 原始文件 |
| --- | --- | --- |
| hero-venom | [沼泽毒液](../public/assets/hero-venom.png) | [原图](./art-sources/batch05-battle.png) |
| hero-stone | [岩石守卫](../public/assets/hero-stone.png) | [原图](./art-sources/batch05-battle.png) |
| hero-sprout | [清风嫩芽](../public/assets/hero-sprout.png) | [原图](./art-sources/batch05-battle.png) |
| hero-flame | [烈焰史莱姆](../public/assets/hero-flame.png) | [原图](./art-sources/batch05-battle.png) |
| hero-frost | [寒冰史莱姆](../public/assets/hero-frost.png) | [原图](./art-sources/batch05-battle.png) |
| hero-priest | [圣光牧师](../public/assets/hero-priest.png) | [原图](./art-sources/batch05-battle.png) |
| hero-miner | [矿工铁镐](../public/assets/hero-miner.png) | [原图](./art-sources/batch05-battle.png) |
| hero-bat | [暗夜蝙蝠](../public/assets/hero-bat.png) | [原图](./art-sources/batch05-battle.png) |
| hero-pudding | [蜜糖布丁](../public/assets/hero-pudding.png) | [原图](./art-sources/batch05-battle.png) |
| hero-thunder | [雷霆史莱姆](../public/assets/hero-thunder.png) | [原图](./art-sources/batch05-battle.png) |
| hero-mech | [发条机甲](../public/assets/hero-mech.png) | [原图](./art-sources/batch05-battle.png) |
| hero-alchemist | [炼金富豪](../public/assets/hero-alchemist.png) | [原图](./art-sources/batch05-battle.png) |
| hero-sakura | [樱花剑豪](../public/assets/hero-sakura.png) | [原图](./art-sources/batch05-battle.png) |
| hero-mermaid | [深海人鱼](../public/assets/hero-mermaid.png) | [原图](./art-sources/batch05-battle.png) |
| hero-captain | [幽灵船长](../public/assets/hero-captain.png) | [原图](./art-sources/batch05-battle.png) |
| hero-shadow | [暗影王者](../public/assets/hero-shadow.png) | [原图](./art-sources/batch05-battle.png) |
| hero-dragonkin | [赤焰龙裔](../public/assets/hero-dragonkin.png) | [原图](./art-sources/batch05-battle.png) |
| hero-aurora | [极光女神](../public/assets/hero-aurora.png) | [原图](./art-sources/batch05-battle.png) |
| hero-archmage | [星界大魔导](../public/assets/hero-archmage.png) | [原图](./art-sources/batch05-battle.png) |
| hero-traveler | [时间旅者](../public/assets/hero-traveler.png) | [原图](./art-sources/batch05-battle.png) |
| hero-valkyrie | [绯红女武神](../public/assets/hero-valkyrie.png) | [原图](./art-sources/batch05-battle.png) |
| hero-echo | [万象共鸣体](../public/assets/hero-echo.png) | [原图](./art-sources/batch05-battle.png) |
| hero-genesis | [创世星灵](../public/assets/hero-genesis.png) | [原图](./art-sources/batch05-battle.png) |
| bg-magma-cavern | [炽热熔岩](../public/assets/bg-magma-cavern.webp) | [原图](./art-sources/batch05-bg-magma-cavern.svg) |
| bg-shadow-ruins | [幽暗古堡](../public/assets/bg-shadow-ruins.webp) | [原图](./art-sources/batch05-bg-shadow-ruins.svg) |
| bg-frost-peak | [凛冬雪原](../public/assets/bg-frost-peak.webp) | [原图](./art-sources/batch05-bg-frost-peak.svg) |

## 补图 06　二阶装备

[两阶并排对照](./art-sources/06-review.png)左半为武器，右半为防具，每对左一阶、右二阶。

### [二阶武器](./art-sources/06-weapons.png)

生成文件 `exec-6c827032-41da-42ea-afc2-381c5b4038b4.png`

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| [木质短棒·重岳](../public/assets/icons/equip-wp_wood_t2.png) | [尖刺弹弓·破军](../public/assets/icons/equip-wp_wood_crit_t2.png) | [疾风树枝·疾影](../public/assets/icons/equip-wp_wood_speed_t2.png) | [学徒木杖·奥秘](../public/assets/icons/equip-wp_wood_skill_t2.png) |
| [青铜短剑·重岳](../public/assets/icons/equip-wp_copper_t2.png) | [猎手匕首·破军](../public/assets/icons/equip-wp_copper_crit_t2.png) | [青铜双刃·疾影](../public/assets/icons/equip-wp_copper_speed_t2.png) | [翠绿魔杖·奥秘](../public/assets/icons/equip-wp_copper_skill_t2.png) |
| [寒铁战斧·重岳](../public/assets/icons/equip-wp_iron_t2.png) | [秘银刺剑·破军](../public/assets/icons/equip-wp_iron_crit_t2.png) | [疾风回旋刃·疾影](../public/assets/icons/equip-wp_iron_speed_t2.png) | [冰霜权杖·奥秘](../public/assets/icons/equip-wp_iron_skill_t2.png) |
| [紫晶法杖·奥秘](../public/assets/icons/equip-wp_crystal_t2.png) | [黑曜重锤·重岳](../public/assets/icons/equip-wp_crystal_heavy_t2.png) | [暗影毒针·破军](../public/assets/icons/equip-wp_crystal_crit_t2.png) | [寒冰飞刃·疾影](../public/assets/icons/equip-wp_crystal_speed_t2.png) |
| [烈焰巨剑·重岳](../public/assets/icons/equip-wp_flame_t2.png) | [雷霆长弓·破军](../public/assets/icons/equip-wp_flame_crit_t2.png) | [黄金回旋镖·疾影](../public/assets/icons/equip-wp_flame_speed_t2.png) | [圣光激光杖·奥秘](../public/assets/icons/equip-wp_flame_skill_t2.png) |
| [屠龙圣枪·重岳](../public/assets/icons/equip-wp_dragon_t2.png) | [血月镰刀·破军](../public/assets/icons/equip-wp_dragon_crit_t2.png) | [暗影裂空刃·疾影](../public/assets/icons/equip-wp_dragon_speed_t2.png) | [炎魔陨星杖·奥秘](../public/assets/icons/equip-wp_dragon_skill_t2.png) |
| [星辰裁决·重岳](../public/assets/icons/equip-wp_exotic_t2.png) | [永恒诛神剑·破军](../public/assets/icons/equip-wp_exotic_crit_t2.png) | [光年疾风枪·疾影](../public/assets/icons/equip-wp_exotic_speed_t2.png) | [创世射线仪·奥秘](../public/assets/icons/equip-wp_exotic_skill_t2.png) |

### [二阶防具](./art-sources/06-armors.png)

生成文件 `exec-5d5fe796-6144-4302-bb4b-1f871ad49e60.png`

| 1 | 2 | 3 | 4 |
| --- | --- | --- | --- |
| [树叶披风·重岳](../public/assets/icons/equip-ar_leaf_t2.png) | [草编护腕·破军](../public/assets/icons/equip-ar_leaf_crit_t2.png) | [轻羽绑腿·疾影](../public/assets/icons/equip-ar_leaf_speed_t2.png) | [布艺兜帽·奥秘](../public/assets/icons/equip-ar_leaf_skill_t2.png) |
| [硬皮护盾·重岳](../public/assets/icons/equip-ar_leather_t2.png) | [猎豹皮甲·破军](../public/assets/icons/equip-ar_leather_crit_t2.png) | [疾风皮靴·疾影](../public/assets/icons/equip-ar_leather_speed_t2.png) | [学徒法袍·奥秘](../public/assets/icons/equip-ar_leather_skill_t2.png) |
| [精钢圆盾·重岳](../public/assets/icons/equip-ar_steel_t2.png) | [秘银轻甲·破军](../public/assets/icons/equip-ar_steel_crit_t2.png) | [风行斗篷·疾影](../public/assets/icons/equip-ar_steel_speed_t2.png) | [寒冰法衣·奥秘](../public/assets/icons/equip-ar_steel_skill_t2.png) |
| [符文战甲·奥秘](../public/assets/icons/equip-ar_rune_t2.png) | [黑曜重盾·重岳](../public/assets/icons/equip-ar_rune_heavy_t2.png) | [暗影刺客衣·破军](../public/assets/icons/equip-ar_rune_crit_t2.png) | [冰晶轻羽甲·疾影](../public/assets/icons/equip-ar_rune_speed_t2.png) |
| [圣光金甲·重岳](../public/assets/icons/equip-ar_gold_t2.png) | [雷霆猎装·破军](../public/assets/icons/equip-ar_gold_crit_t2.png) | [流金风衣·疾影](../public/assets/icons/equip-ar_gold_speed_t2.png) | [星辉大魔袍·奥秘](../public/assets/icons/equip-ar_gold_skill_t2.png) |
| [不死鸟壁垒·重岳](../public/assets/icons/equip-ar_phoenix_t2.png) | [血月战衣·破军](../public/assets/icons/equip-ar_phoenix_crit_t2.png) | [裂空影甲·疾影](../public/assets/icons/equip-ar_phoenix_speed_t2.png) | [炎魔护心镜·奥秘](../public/assets/icons/equip-ar_phoenix_skill_t2.png) |
| [创世神盾·重岳](../public/assets/icons/equip-ar_exotic_t2.png) | [永恒修罗甲·破军](../public/assets/icons/equip-ar_exotic_crit_t2.png) | [光年流光甲·疾影](../public/assets/icons/equip-ar_exotic_speed_t2.png) | [星界真理袍·奥秘](../public/assets/icons/equip-ar_exotic_skill_t2.png) |

## 补图 07　商城与双周活动

[商城原图](./art-sources/07-shop.png) · [活动原图](./art-sources/07-events.png) · [生成描述](./art-sources/07-prompts.md) · [礼包剪影与小图](./art-sources/07-roles.png)

![11 张商城图与 4 张活动横幅](./art-sources/07-review.png)

| 用途 | 成品 |
| --- | --- |
| 权益 | [永恒特权](../public/assets/icons/shop-privilege_eternal.png)、[钻石月卡](../public/assets/icons/shop-monthly_card_30d.png)、[进阶战令](../public/assets/icons/shop-pass.png) |
| 钻石 | [300](../public/assets/icons/shop-gems_6.png)、[1500](../public/assets/icons/shop-gems_30.png)、[3600](../public/assets/icons/shop-gems_68.png)、[7000](../public/assets/icons/shop-gems_128.png)、[18000](../public/assets/icons/shop-gems_328.png) |
| 礼盒与头像组合 | [烈焰首充](../public/assets/icons/shop-first_charge_flame.png)、[幽灵船长](../public/assets/icons/shop-pack_captain.png)、[绯红女武神](../public/assets/icons/shop-pack_valkyrie.png) |
| 双周活动 | [星界大富翁](../public/assets/event-star_monopoly.webp)、[深海翻牌寻宝](../public/assets/event-deep_sea_flip.webp)、[愤怒哥布林节](../public/assets/event-goblin_festival.webp)、[龙族庆典](../public/assets/event-dragon_celebration.webp) |

## 补图 08　旧图复核

[生成描述及原始任务名](./art-sources/08-prompts.md) · [剪影及缩图](./art-sources/08-review.png) · [森林同屏](./art-sources/08-stage.png) · [暗色场景](./art-sources/08-dark.png)

| 原图 | 重制成品 |
| --- | --- |
| [角色 3 × 4，末格空](./art-sources/08-roles.png) | [普通哥布林](../public/assets/monster-goblin.png)、[狂暴哥布林王](../public/assets/boss-goblin-king.png)、[极寒冰霜巨兽](../public/assets/monster-frost.png)、[熔火魔像](../public/assets/monster-magma.png)、[暗影死灵骑士](../public/assets/monster-shadow.png)、[翡翠史莱姆](../public/assets/hero-slime.png)、[雷鸣小鸡](../public/assets/comp-chicken.png)、[秘法雪鸮](../public/assets/comp-owl.png)、[剧毒蜗牛](../public/assets/comp-snail.png)、[翡翠战蛙](../public/assets/comp-frog.png)、[赤焰小龙](../public/assets/comp-dragon.png) |
| [图标 3 × 4](./art-sources/08-icons.png) | [史莱姆连击](../public/assets/icons/skill-barrage.png)、[剧毒沼泽](../public/assets/icons/skill-poison.png)、[连锁闪电](../public/assets/icons/skill-lightning.png)、[冰霜新星](../public/assets/icons/skill-frost.png)、[狂暴光环](../public/assets/icons/skill-rage.png)、[陨石火雨](../public/assets/icons/skill-meteor.png)、[攻击力](../public/assets/icons/stat-atk.png)、[生命值](../public/assets/icons/stat-hp.png)、[攻击速度](../public/assets/icons/stat-aspd.png)、[暴击率](../public/assets/icons/stat-critRate.png)、[暴击伤害](../public/assets/icons/stat-critDmg.png)、[生命恢复](../public/assets/icons/stat-hpRegen.png) |
| [森林原画](./art-sources/08-forest.png) | [翠绿森林](../public/assets/bg-forest.webp) |
| [手绘矢量前景](./art-sources/08-foliage.svg) | [前景草叶](../public/assets/fg-foliage.png) |
