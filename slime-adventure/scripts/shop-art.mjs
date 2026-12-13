import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const dir = 'docs/art-sources/';
const manifest = dir + 'manifest.csv';
const original = readFileSync(manifest, 'utf8');
const verify = process.argv.includes('--check');
const hash = data => createHash('sha256').update(data).digest('hex');
const rows = [];
const preview = [];

async function slice(sheet, cols, index, id, name, rect, portrait) {
  const source = readFileSync(dir + sheet);
  const [left, top, width, height] = rect;
  const event = id.startsWith('event-');
  const path = event ? 'public/assets/' + id + '.webp' : 'public/assets/icons/' + id + '.png';
  const crop = sharp(source).extract({left, top, width, height});
  let data;
  if (event) {
    data = await crop.resize(800, 200).webp({quality: 90}).toBuffer();
  } else {
    let icon;
    if (portrait) {
      const gift = await crop.resize(49, 49, {fit: 'contain', background: 'transparent'}).png().toBuffer();
      const face = await sharp('public/assets/icons/slime-' + portrait + '.png').resize(116).png().toBuffer();
      icon = sharp({create:{width:128,height:128,channels:4,background:'transparent'}})
        .composite([{input:face,left:4,top:4},{input:gift,left:portrait==='valkyrie'?4:75,top:75}]);
    } else {
      icon = crop.resize(120,120,{fit:'contain',background:'transparent'})
        .extend({top:4,left:4,right:4,bottom:4,background:'transparent'});
    }
    data = await icon.png({palette:true,quality:98}).toBuffer();
    const alpha = await sharp(data).extractChannel('alpha').raw().toBuffer();
    assert(alpha.every((a,i) => !a || (i%128 >= 3 && i%128 < 125 && i >= 384 && i < 125*128)), id);
  }
  rows.push([sheet,hash(source),1+Math.floor(index/cols),1+index%cols,id,name,path,hash(data),...rect,event?'800x200':128,'待提交'].join(','));
  if (verify) assert(readFileSync(path).equals(data),path);
  else writeFileSync(path,data);
  const n = preview.length;
  preview.push({input:await sharp(data).resize(event?480:80).png().toBuffer(),
    left:event?0:n%6*80,top:event?160+index*120:Math.floor(n/6)*80});
}

const items = [
  ['privilege_eternal','永恒祝福特权卡',[0,0,420,387]],
  ['monthly_card_30d','30 天钻石月卡',[420,0,411,387]],
  ['pass','进阶战令',[831,0,423,387]],
  ['gems_6','300 钻石',[22,410,374,350]],
  ['gems_30','1500 钻石',[400,390,435,380]],
  ['gems_68','3600 钻石',[835,390,419,410]],
  ['gems_128','7000 钻石',[0,800,412,454]],
  ['gems_328','18000 钻石',[412,780,428,474]],
];
for (const [i,[key,name,rect]] of items.entries()) {
  await slice('07-shop.png',3,i,'shop-'+key,name,rect);
}
for (const [key,name,portrait] of [
  ['first_charge_flame','烈焰启程首充包','flame'],
  ['pack_captain','幽灵船长航行包','captain'],
  ['pack_valkyrie','绯红女武神礼赞','valkyrie'],
]) {
  await slice('07-shop.png',3,8,'shop-'+key,name,[840,810,414,444],portrait);
}
for (const [i,[type,name,top]] of [
  ['star_monopoly','星界大富翁',0],
  ['deep_sea_flip','深海翻牌寻宝',314],
  ['goblin_festival','愤怒哥布林节',627],
  ['dragon_celebration','龙族庆典',940],
].entries()) {
  await slice('07-events.png',1,i,'event-'+type,name,[7,top,1240,310]);
}
const existing = original.split(/\r?\n/).filter(line => /^07-(shop|events)\.png,/.test(line));
if (verify || existing.length) assert.deepEqual(existing,rows);
if (!verify) {
  await sharp({create:{width:480,height:640,channels:3,background:'#ffefcd'}})
    .composite(preview).png().toFile(dir+'07-review.png');
  if (!existing.length) appendFileSync(manifest,(original.endsWith('\n')?'':'\n')+rows.join('\n')+'\n');
}
console.log(rows.length,verify?'verified':'generated');
