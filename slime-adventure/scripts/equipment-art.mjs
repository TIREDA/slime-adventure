import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { WEAPON_CATALOG, ARMOR_CATALOG } from '../src/data/catalog.ts';

const dir = 'docs/art-sources/';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const rows = [], preview = [];
for (const [sheet, catalog] of [['06-weapons.png', WEAPON_CATALOG], ['06-armors.png', ARMOR_CATALOG]]) {
  const src = readFileSync(dir + sheet);
  const { data, info: {width: w, height: h} } = await sharp(src).raw().toBuffer({resolveWithObject:true});
  const labels = new Int32Array(w*h), parts = [];
  const steps = [-1,1,-w,w];
  let label = 0;
  for (let p=0;p<w*h;p++) {
    if (labels[p] || data[p*4+3]<150) continue;
    const pixels = [p];
    labels[p] = ++label;
    let left=w, top=h, right=0, bottom=0;
    for (const i of pixels) {
      const x=i%w, y=Math.floor(i/w);
      left=Math.min(left,x); right=Math.max(right,x);
      top=Math.min(top,y); bottom=Math.max(bottom,y);
      for (const j of steps.map(step=>i+step)) if (!labels[j] && data[j*4+3]>=150 && Math.abs(j%w-x)<=1) {
        labels[j]=label;
        pixels.push(j);
      }
    }
    if (pixels.length>300) parts.push({left,top,right,bottom,label,pixels});
  }
  // Assign solid islands by center. The comet trail has a detached curl.
  const items = catalog.filter(item=>item.id.endsWith('_t2'));
  const groups = items.map(()=>[]);
  for (const part of parts) {
    const col=Math.floor((part.left+part.right)*2/w);
    const row=Math.floor((part.top+part.bottom)*3.5/h);
    groups[row*4+col].push(part);
  }
  for (const [index, group] of groups.entries()) {
    if (group.filter(p=>p.pixels.length>10000).length!==1) throw Error(sheet+' '+index);
    const row=Math.floor(index/4), col=index%4;
    const {id,name}=items[index];
    const left=Math.max(0,Math.min(...group.map(p=>p.left))-4);
    const top=Math.max(0,Math.min(...group.map(p=>p.top))-4);
    const width=Math.min(w,Math.max(...group.map(p=>p.right))+5)-left;
    const height=Math.min(h,Math.max(...group.map(p=>p.bottom))+5)-top;
    // Keep antialiased edges and translucent highlights, exclude neighboring sprites.
    const rgba=Buffer.alloc(width*height*4);
    for (const part of group) {
      for (const i of part.pixels) {
        for (let dy=-3;dy<=3;dy++) for (let dx=-3;dx<=3;dx++) {
          const x=i%w+dx-left, y=Math.floor(i/w)+dy-top;
          if (x<0 || x>=width || y<0 || y>=height) continue;
          const j=i+dy*w+dx;
          if (data[j*4+3]<12 || (labels[j] && labels[j]!==part.label)) continue;
          rgba.writeUInt32LE(data.readUInt32LE(j*4),(y*width+x)*4);
        }
      }
    }
    const png=await sharp(rgba,{raw:{width,height,channels:4}})
      .resize(120,120,{fit:'contain',background:'#0000'})
      .extend({top:4,bottom:4,left:4,right:4,background:'#0000'})
      .png({palette:true,quality:98}).toBuffer();
    const path='public/assets/icons/equip-'+id+'.png';
    if (process.argv.includes('--check')) {
      if (!readFileSync(path).equals(png)) throw Error(path);
    } else writeFileSync(path,png);
    rows.push([sheet,hash(src),row+1,col+1,id,name,path,hash(png),left,top,width,height,128,'待提交'].join(','));
    for (const [tier,file] of [path.replace('_t2',''),path].entries()) {
      const input=await sharp(file).resize(64).png().toBuffer();
      preview.push({input,left:(catalog===ARMOR_CATALOG?600:0)+col*150+tier*66+8,top:row*76+6});
    }
  }
}
const manifest=dir+'manifest.csv';
const old=readFileSync(manifest,'utf8').trimEnd().split(/\r?\n/);
const match=line=>/^06-(weapons|armors)\.png,/.test(line);
if (process.argv.includes('--check')) {
  if (old.filter(match).map(s=>s.slice(0,s.lastIndexOf(','))).join('\n')!==rows.map(s=>s.slice(0,s.lastIndexOf(','))).join('\n')) throw Error(manifest);
} else {
  writeFileSync(manifest,[...old.filter(line=>!match(line)),...rows].join('\n')+'\n');
  await sharp({create:{width:1200,height:532,channels:3,background:'#ede0c9'}}).composite(preview).png().toFile(dir+'06-review.png');
}
console.log(rows.length+' tier two items');
