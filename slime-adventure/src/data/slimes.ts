const grades = {
  rare: ['稀有', '#0ea5e9', 0.04],
  epic: ['史诗', '#a855f7', 0.08],
  legendary: ['传说', '#f59e0b', 0.18],
  mythic: ['神话', '#f43f5e', 0.32],
  exotic: ['永恒', '#eab308', 0.4],
} as const;

function slime<Id extends string>(
  id: Id, name: string, grade: keyof typeof grades, icon: string, auraColor: number,
  source: string | number, attack: number, hp: number, skillName: string,
  skillMultiplier: number, skillCooldown = 6, tintHex = auraColor
) {
  const [rarityName, rarityColor, perLevelOwnedAtk] = grades[grade];
  return {
    id, name, grade, rarityName, rarityColor, icon, auraColor, tintHex,
    unlockGems: typeof source === 'number' ? source : 0,
    source: typeof source === 'string' ? source : source + ' 钻石',
    baseOwnedAtkBonus: attack / 100, baseOwnedHpBonus: hp / 100, perLevelOwnedAtk,
    skillName, skillCooldown, skillMultiplier,
  };
}

export const SLIME_CATALOG = [
  slime('emerald','翡翠史莱姆','rare','🍃',0x4ade80,'初始赠送',15,15,'果冻连弹',2.2,5,0xffffff),
  slime('venom','沼泽毒液','rare','🫧',0xb478f0,'通关 1-5',18,15,'剧毒喷溅',2.6),
  slime('stone','岩石守卫','rare','🪨',0xc49463,'通关 1-10',15,25,'地震重击',2.8),
  slime('sprout','清风嫩芽','rare','🌱',0x8cebc1,400,20,15,'疾风连刃',2.5,5),
  slime('flame','烈焰史莱姆','epic','🔥',0xf97316,800,45,30,'熔岩爆裂',3.4,5.5,0xff8a65),
  slime('frost','寒冰史莱姆','epic','❄️',0x38bdf8,1200,50,45,'极寒风暴',3.8,6,0x80d8ff),
  slime('priest','圣光牧师','epic','☀️',0xffeca3,'村庄突袭碎片',45,55,'圣光裁决',3.3),
  slime('miner','矿工铁镐','epic','⛏️',0xd79e57,'挖矿第 15 层',50,40,'巨石爆破',3.6),
  slime('bat','暗夜蝙蝠','epic','🦇',0xcb638f,'首领讨伐碎片',55,35,'猩红蝠群',3.8),
  slime('pudding','蜜糖布丁','epic','🍮',0xffc054,'七日签到',48,45,'甜蜜震荡',3.5),
  slime('thunder','雷霆史莱姆','legendary','⚡',0xfacc15,1800,90,65,'天雷裁决',4.8,5,0xffe57f),
  slime('mech','发条机甲','legendary','⚙️',0x84c6ed,'4-10 进阶战令',95,80,'激光矩阵',5),
  slime('alchemist','炼金富豪','legendary','🪙',0xffb233,'挖矿第 40 层',85,70,'黄金流星',4.9),
  slime('sakura','樱花剑豪','legendary','🌸',0xf99bca,'活动兑换',105,65,'居合乱舞',5.2),
  slime('mermaid','深海人鱼','legendary','🐚',0x47cded,2200,95,85,'潮汐巨浪',5),
  slime('captain','幽灵船长','legendary','⚓',0x7ae0d4,'船长礼包',100,75,'幽灵炮击',5.1),
  slime('shadow','暗影王者','mythic','👑',0xc084fc,2800,160,110,'暗影湮灭',6.8,5.5,0xd1a3ff),
  slime('dragonkin','赤焰龙裔','mythic','🐲',0xf65834,'通关 5-10',170,120,'龙息焚天',6),
  slime('aurora','极光女神','mythic','🌈',0x96f0ee,'通关 8-10',165,130,'极光审判',6.5),
  slime('archmage','星界大魔导','mythic','🌠',0x949aff,'赛季活动',180,110,'陨星天降',7),
  slime('traveler','时间旅者','mythic','⏳',0xb9badb,'赛季活动',175,125,'时停裂隙',6.8),
  slime('valkyrie','绯红女武神','mythic','🪽',0xff597a,'女武神礼包',185,120,'圣枪裁决',6.5),
  slime('echo','万象共鸣体','exotic','🔮',0xd5a6fc,'集齐 18 只',260,180,'万象归一',8),
  slime('genesis','创世星灵','exotic','🌟',0xffeb89,'神话碎片合成',300,200,'创世新星',10),
];

export type SlimeDef = typeof SLIME_CATALOG[number];
export type SlimeId = SlimeDef['id'];
export const FRAGMENTS_REQUIRED = 5;
export const SKILL_EFFECTS: Partial<Record<SlimeId, string>> = {
  venom: '持续毒伤 2 秒', stone: '无敌 1 秒', frost: '减速 3 秒',
  priest: '治疗全队', bat: '恢复生命', miner: '掉落金币', alchemist: '掉落金币',
  thunder: '必定暴击', mermaid: '减速并易伤 3 秒', dragonkin: '必暴并灼烧 2 秒',
  aurora: '技能冷却减 1 秒', traveler: '减速 3 秒', valkyrie: '首领双倍伤害',
  genesis: '狂暴 2 秒', pudding: '狂暴 2 秒',
};
export const MECH_PASS_STAGE = 40;
export const ASSIST_INTERVAL = 12;
export const ASSIST_POWER = 0.7;

export function getSlimeUpgradeCrystalCost(level: number): number {
  return Math.floor(15 * Math.pow(1.22, level - 1));
}

export function getSlimeAttack(def: SlimeDef, level: number): number {
  return def.baseOwnedAtkBonus + (level - 1) * def.perLevelOwnedAtk + Math.min(5, Math.floor(level / 20)) * 0.1;
}
