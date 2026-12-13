import sharp from 'sharp';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const dir='docs/art-sources/', check=process.argv.includes('--check');
const hash=b=>createHash('sha256').update(b).digest('hex');
const rows=[], review=[];
function save(sheet,id,name,bytes,box,size,i=0,icons=false){
  const path='public/assets/'+(icons?'icons/':'')+id+(id==='bg-forest'?'.webp':'.png');
  if(check) assert(bytes.equals(readFileSync(path)),path);
  else if(!existsSync(path)||!bytes.equals(readFileSync(path))) writeFileSync(path,bytes);
  rows.push([sheet,hash(readFileSync(dir+sheet)),1+Math.floor(i/3),1+i%3,id,name,path,hash(bytes),...box,size,'待提交'].join(','));
}

const sheets=[
  [
    "monster-goblin boss-goblin-king monster-frost monster-magma monster-shadow hero-slime comp-chicken comp-owl comp-snail comp-frog comp-dragon",
    "普通哥布林 狂暴哥布林王 极寒冰霜巨兽 熔火魔像 暗影死灵骑士 翡翠史莱姆 雷鸣小鸡 秘法雪鸮 剧毒蜗牛 翡翠战蛙 赤焰小龙"
  ],
  [
    "skill-barrage skill-poison skill-lightning skill-frost skill-rage skill-meteor stat-atk stat-hp stat-aspd stat-critRate stat-critDmg stat-hpRegen",
    "史莱姆连击 剧毒沼泽 连锁闪电 冰霜新星 狂暴光环 陨石火雨 攻击力 生命值 攻击速度 暴击率 暴击伤害 生命恢复"
  ]
];
for(const [kind,[ids,names]] of sheets.entries()){
  const sheet=kind?'08-icons.png':'08-roles.png';
  const source=readFileSync(dir+sheet);
  for(const [i,id] of ids.split(' ').entries()){
    const r=Math.floor(i/3), c=i%3;
    const xs=kind?[0,360,719,1086]:[[0,316,733,1086],[0,368,720,1086],[0,336,733,1086],[0,384,755,1086]][r];
    const ys=kind?[0,360,723,1076,1448]:[0,360,718,1076,1448];
    const left=r===3&&c===1?340:xs[c],top=ys[r],width=xs[c+1]-left,height=ys[r+1]-top;
    const pixels=await sharp(source).extract({left,top,width,height}).raw().toBuffer();
    // Follow the diagonal gap between the frog's hands and the dragon's wing,
    // and between the target and the impact burst.
    for(let y=0;y<height;y++) for(let x=0;x<width;x++){
      const p=4*(y*width+x)+3;
      const split=kind?(y<139?360:344):(y<130?360:384);
      if(pixels[p]<12 || (r===3 && c<2 && (x+left<split)!==(c===0))) pixels[p]=0;
    }
    const size=i<5&&!kind?256:128;
    const png=await sharp(pixels,{raw:{width,height,channels:4}})
      .trim({threshold:12}).resize(size-8,size-8,{fit:'contain',background:'#0000'})
      .extend({top:4,bottom:4,left:4,right:4,background:'#0000'})
      .png({palette:true,quality:98}).toBuffer();
    save(sheet,id,names.split(' ')[i],png,[left,top,width,height],size,i,!!kind);
    const topY=kind?516+Math.floor(i/6)*90:r*128;
    const x0=kind?i%6*144:c*312;
    for(const [offset,h] of (kind?[[4,76],[92,32]]:[[4,116],[128,72],[237,42],[237,38],[280,34]])){
      const img=sharp(png);
      if(offset===128) img.trim().linear([0,0,0,1],[0,0,0,0]);
      review.push({input:await img.resize({height:h}).png().toBuffer(),left:x0+offset,top:topY+(h===38?70:h===34?74:4)});
    }
  }
}
const tile=await sharp(dir+'08-forest.png').resize(1104,920).png().toBuffer();
const forest=await sharp({create:{width:2208,height:920,channels:3,background:'#fff'}})
  .composite([{input:tile,left:0,top:0},{input:await sharp(tile).flop().png().toBuffer(),left:1104,top:0}])
  .webp({quality:92}).toBuffer();
save('08-forest.png','bg-forest','翠绿森林',forest,[0,0,1374,1145],'2208x920');
const leaves=await sharp(dir+'08-foliage.svg').png().toBuffer();
save('08-foliage.svg','fg-foliage','前景草叶',leaves,[0,0,1080,132],'1080x132');
const csv=dir+'manifest.csv', lines=readFileSync(csv,'utf8').trimEnd().split(/\r?\n/);
if(check) assert.deepEqual(lines.filter(l=>/^08-(roles|icons|forest|foliage)\./.test(l)).map(l=>l.slice(0,l.lastIndexOf(','))),rows.map(l=>l.slice(0,l.lastIndexOf(','))));
else {
  writeFileSync(csv,[...lines.filter(l=>!/^08-(roles|icons|forest|foliage)\./.test(l)),...rows].join('\n')+'\n');
  await sharp({create:{width:940,height:700,channels:3,background:'#8898ae'}}).composite(review).png().toFile(dir+'08-review.png');
}
console.log(rows.length+' assets');
