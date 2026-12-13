# 素材补图计划与验收清单

2026-12-13 · 基于提交 `708ee44` 的静态核对 · [来源台账](./ASSET_ORIGIN.md) · [已核实图标目录](./ASSET_CATALOG.md)

**先处理同伴上阵的贴图风险，再补齐图鉴和功能页。** 补图前有 141 张运行时图片中，110 张已有原创记录，31 张待核实。下表按使用位置计数，同一张全身原画可以用于战斗和头像。**第 01 批已完成，剩余批次待验收。** 现有 177 张运行时图片，其中 146 张已核实，31 张待核实。

## 批次与完成条件

| 批次 | 优先级 | 用途 | 项数 | 验收重点 |
| --- | --- | --- | ---: | --- |
| 01（已完成） | P0 | 技能 18、同伴 18 | 36 | 图鉴、召唤结果、技能栏和同伴栏无缺图 |
| 02 | P0 | 史莱姆头像 19、副本入口 2 | 21 | 军团与冒险页锁定、解锁状态都显示正确图片 |
| 03 | P0 | 遗物 21、科研 8、村落建筑 3 | 32 | 原创图形替换字符，升级和装备状态清楚 |
| 04 | P0 | 同伴战斗形象 | 31 | 36 种同伴逐一上阵，检查五只同场与换队 |
| 05 | P1 | 史莱姆战斗形象 23、场景 3 | 26 | 切换主战与章节时形象对应，昼夜效果正常 |
| 06 | P1 | 二阶武器 28、二阶防具 28 | 56 | 同系列两阶在图鉴和召唤结果中可区分 |
| 07 | P2 | 商城商品 11、活动主视觉 4 | 15 | 商品、活动主题与实际展示一致 |
| 08 | P1 | 旧图来源复核 | 0～31 | 逐项记录来源、替换或停用结论 |
| 09 | 持续 | 第三方图标、Emoji 与程序素材 | 单列 | 核对实际使用位置、回退状态和原创依据 |

前四批共 **120 项**，即 89 个界面用途和 31 个战斗用途。前七批共 217 项，若旧图全部重制则合计 248 项。这个上限只适用于前八批。第 05～07 批属于视觉升级，已有共用画面的功能可继续使用。

## 01～02　缺图和替代显示

完整名称与 ID 见[来源台账的 57 项明细](./ASSET_ORIGIN.md#p5-扩容后的图片覆盖)。图片放在 `public/assets/icons/`，遵循[尺寸与命名约定](./DESIGN_AND_ARCH.md#33-舞台坐标与素材目录约定参考基准)。

| 目标文件 | 当前表现 | 接入工作 |
| --- | --- | --- |
| `skill-<id>.png` × 18 | 已接入 18 张 | 同时检查图鉴及主界面技能栏 |
| `comp-<id>.png` × 18 | 已接入 18 张全身图 | 与第 04 批共用透明全身原画，按需裁头像 |
| `slime-<id>.png` × 19 | 内联图形和字符 | 更新军团面板仅允许 5 个 ID 加载图片的判断 |
| `dungeon-<id>.png` × 2 | 字符 | 更新符文秘境、萌宠乐园的显示分支 |

接入位置为 [collectionArt.ts](../src/ui/collectionArt.ts)、[App.tsx](../src/App.tsx) 和 [MetaPanels.tsx](../src/ui/MetaPanels.tsx)。同伴图鉴优先读取 `spriteAsset`，需要单独头像时检查实际取图顺序。

## 03　遗物、科研与建筑

按 [EndgameSystem.ts](../src/core/EndgameSystem.ts) 的 ID 制作。建议统一用 `public/assets/icons/<id>.png`，在 [EndgamePanels.tsx](../src/ui/EndgamePanels.tsx) 替换对应的 `def.icon` 和 `b.icon`。各行的名称与 ID 顺序一致。

| 类别 | 名称 | ID |
| --- | --- | --- |
| 财富 | 古代金币、黄金软垫、幸运骰子 | `rel_coin_atk`、`rel_coin_gold`、`rel_coin_dice` |
| 面具 | 史莱姆面具、狂战面具、幻影假面 | `rel_mask_skill`、`rel_mask_crit`、`rel_mask_phantom` |
| 项链 | 翡翠护符、红宝石项链、鲜血吊坠 | `rel_neck_hp`、`rel_neck_aspd`、`rel_neck_blood` |
| 羽毛 | 天使之羽、疾风圣羽、雷鸟尾羽 | `rel_feath_comp`、`rel_feath_crit`、`rel_feath_thunder` |
| 书籍 | 学者笔记、禁忌魔典、元素法典 | `rel_book_atk`、`rel_book_boss`、`rel_book_element` |
| 雕像 | 小鸡雕像、巨龙雕像、史莱姆神像 | `rel_stat_comp`、`rel_stat_skill`、`rel_stat_slime` |
| 圣杯 | 烈焰圣杯、创世圣杯、裁决圣杯 | `rel_chal_atk`、`rel_chal_gold`、`rel_chal_judge` |
| 科研 | 果冻压缩术、弹性护膜、炼金提纯、神经加速 | `res_atk`、`res_hp`、`res_gold`、`res_aspd` |
| 科研 | 弱点洞察、奥术增幅、羁绊训练、屠王策略 | `res_crit`、`res_skill`、`res_comp`、`res_boss` |
| 建筑 | 果冻工坊、符文矿场、战利品宝库 | `b_workshop`、`b_altar`、`b_vault` |

## 04～05　战斗舞台

[StageCanvas.ts](../src/render/StageCanvas.ts) 在补图前的同伴纹理表只有 `chicken`、`snail`、`frog`、`owl`、`dragon`。创建同伴时会读取 `tex.height`。补图 01 已按同伴目录加载并加入缺图回退，第 04 批继续验收全员战斗表现。

- **已有图标的 13 只**可先测试透明边缘、裁切和缩放。满足战斗显示要求即可复用。对应 ID 为 `abyss_toad`、`celestial_tiger`、`chrono_spirit`、`forest_fox`、`frost_wolf`、`jade_serpent`、`phoenix_chick`、`sand_scorpion`、`star_dragon`、`tadpole_scout`、`void_cat`、`whelp_green`、`wisp_sprite`。
- **另 18 只**与第 01 批同伴相同。已绘制全身并复用图鉴版，待逐只验收。
- **史莱姆**现有主角图由代码染色。建议保留翡翠为基础形象，其余 23 只按[角色表](../src/data/slimes.ts)制作，和第 02 批共享设计。基础图来源另按第 08 批复核。
- **场景**保留翠绿森林，按[章节配置](../src/data/stages.ts)补炽热熔岩 `magma-cavern`、幽暗古堡 `shadow-ruins`、凛冬雪原 `frost-peak`。检查横向拼接、前景遮挡和色彩叠加。

## 06～09　复用、替换与来源核对

- **二阶装备**按[装备表](../src/data/catalog.ts)中带 `_t2` 的 ID 制作。当前取图函数会移除后缀，接入时优先查独立图，尚未完成的条目继续复用基础图。
- **商城**覆盖[商品表](../src/data/shop.ts)中的首充、特权、月卡、船长礼包、女武神礼包、战令和五档钻石。可复用头像和钻石原画，在 [ShopModal.tsx](../src/ui/ShopModal.tsx) 核对映射。
- **活动**为星界大富翁、深海翻牌寻宝、愤怒哥布林节、龙族庆典各规划一张主视觉。
- **旧图**按[31 张清单](./ASSET_ORIGIN.md#仍待核实的-31-张存量图片)复核。特别检查 6 张 `ar_*.png` 与已核实的 `equip-ar_*.png`，确认不再使用的旧图登记停用，避免重画。
- **通用图形**静态检查发现至少 22 种 Lucide 组件。先复用已有金币、钻石和祝福图标，再用原创 SVG 补齐锁定、音量、操作按钮等。逐页核对挖矿、奖励、活动、提示与缺图回退中的 Emoji，已在前几批覆盖的用途不重复计数。
- **程序素材**核实舞台绘制、内联图形、动画、Web Audio 音效与音乐的源代码来源。缺少原创依据的部分另列重制清单。

## 每批交付检查

第 01 批的检查结果见[来源台账](./ASSET_ORIGIN.md#新增与替换记录)，基于 `708ee44`，素材提交于 `7fd06d5`。以下清单供各批复用。

- [ ] 在[来源台账](./ASSET_ORIGIN.md)记录日期、资源 ID、生成方式、原始文件或代码路径、复用关系和例外。
- [ ] 图集保留未经修改的原图，按[现有清单](./art-sources/manifest.csv)记录裁切参数和 SHA-256，复切比对成品并更新[图文目录](./ASSET_CATALOG.md)。
- [ ] 核对实际加载路径，无缺图请求和控制台异常。检查 320 × 640、360 × 740、390 × 844 视口的清晰度、透明边缘、锁定与解锁状态。
- [ ] 完成对应批次的场景检查，记录结果、未通过项和提交号。涉及代码改动时运行 `npm test` 与 `npm run build`。
