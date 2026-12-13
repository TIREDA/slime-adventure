import sharp from 'sharp';
import { SLIME_CATALOG } from '../src/data/slimes.ts';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const dir='docs/art-sources/';
const rows=readFileSync(dir+'manifest.csv','utf8').split(/\r?\n/).filter(x=>x.startsWith('batch05-'));
assert.equal(rows.length,26);
for(const row of rows){
 const [source,sha,,,,,file,out,x,y,w,h]=row.split(',');
 const original=readFileSync(dir+source);
 assert.equal(createHash('sha256').update(original).digest('hex'),sha);
 const data=await (source.endsWith('.svg')?sharp(original).webp({lossless:true}):
  sharp(original).extract({left:+x,top:+y,width:+w,height:+h}).resize(128).png({palette:true,quality:98})).toBuffer();
 assert.equal(createHash('sha256').update(data).digest('hex'),out);
 assert(data.equals(readFileSync(file)),file);
}
const layers=[];
for(const [i,{id}] of SLIME_CATALOG.entries()){
 const file='public/assets/hero-'+(id==='emerald'?'slime':id)+'.png';
 const x=i%4*250,top=Math.floor(i/4)*100;
 for(const [input,left,size] of [['public/assets/icons/slime-'+id+'.png',0,72],[file,74,82],[file,157,42],[file,202,42]]){
   let img=sharp(input).resize(size,size,{fit:'contain',background:'#00000000'});
   if(left===202)img=img.linear([0,0,0,1],[0,0,0,0]);
   layers.push({input:await img.png().toBuffer(),left:x+left,top:top+Math.round((82-size)/2)});
 }
 layers.push({input:Buffer.from(`<svg width="250" height="18"><text x="80" y="14" font-family="Arial" fill="white">${id}</text></svg>`),left:x,top:top+82});
}
for(const [i,id] of ['magma-cavern','shadow-ruins','frost-peak'].entries()){
 const input=await sharp('public/assets/bg-'+id+'.webp').resize(330).png().toBuffer();
 for(let j=0;j<3;j++)layers.push({input,left:j*330,top:610+i*282});
}
await sharp({create:{width:1000,height:1460,channels:3,background:'#597294'}}).composite(layers).png().toFile(dir+'batch05-review.png');
console.log('26 files verified');
