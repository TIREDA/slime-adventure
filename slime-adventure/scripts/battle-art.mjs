// Codex original vector artwork. Run from slime-adventure with node scripts/battle-art.mjs
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SLIME_CATALOG } from '../src/data/slimes.ts';
import { landscape } from './landscapes.mjs';

const ink='#331934', white='#fffef2', gold='url(#gold)', gel='url(#gel)', pink='#ff829a';
const path=(d,fill=gel,w=3,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const oval=(cx,cy,rx,ry,fill=gel,w=0)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`;
const line=(d,color=ink,w=3)=>path(d,'none',w,color);
const group=(transform,s)=>`<g transform="${transform}">${s}</g>`;
const mirror=s=>s+group('translate(128 0) scale(-1 1)',s);
const shine=(x,y)=>group(`translate(${x} ${y}) rotate(-34)`,oval(0,0,9,4,white)+oval(13,1,2,2,white));
const star=(x,y,r)=>group(`translate(${x} ${y}) scale(${r/20})`,path('M0 -20L6 -6L21 -5L10 5L13 19L0 12L-13 19L-10 5L-21 -5L-6 -6Z',gold)+line('M-10 -3L-3 -4L0 -12',white));
const wing=path('M51 70Q27 65 8 32Q1 59 17 65Q6 82 25 83Q22 99 48 91Z','url(#wing)')+line('M17 65L32 73M25 83L34 84','#b787c4',2);
const mouth={
 laugh:path('M-10 6Q0 11 10 6Q9 22 0 22Q-9 22 -10 6',ink,2)+oval(0,17,6,4,pink),
 grin:path('M-11 8Q1 12 13 4Q5 24 -11 8',white,2),
 fang:path('M-14 6Q0 11 14 4L8 16L5 10L-6 12L-9 17Z',white,2),
 roar:oval(0,14,12,12,ink)+oval(0,19,8,5,pink)+path('M-9 9L-6 14L-3 7L6 7L8 12L10 8',white,0),
 pout:oval(0,11,4,5,pink,2), calm:line('M-6 9Q0 14 6 9'),
 stern:line('M-7 11L6 10'), sly:line('M-6 10Q5 12 10 6'),
};
function face(x,y,angle,eyes,expression,size=1){
 const eye=(kind,dir)=>group(`scale(${dir} 1) translate(-16 0)`,
   kind==='c'?line('M-7 0Q0 8 7 0',ink,4):
   kind==='w'?line('M-6 -6L5 0L-6 4',ink,4):
   kind==='p'?oval(0,0,10,10,ink)+line('M-6 -6L6 6M-6 6L6 -6','#795273',2):
   kind==='s'?path('M-8 -2L7 -3Q6 15 -8 -2',white,2)+oval(2,1,3,3,ink):
   oval(0,0,kind==='o'?7:5,8,ink)+oval(-1,-3,2.5,3,white)+(kind==='a'?line('M-8 -10L5 -4',ink,4):''));
 return group(`translate(${x} ${y}) rotate(${angle}) scale(${size})`,
  mirror(oval(-23,9,6,3,'#ff858d'))+eye(eyes[0],1)+eye(eyes[1],-1)+(mouth[expression]??''));
}
const palette={
 purple:['#f8a7ff','#9822d6','#490575'], mint:['#cdff95','#28e58d','#089890'],
 fire:['#ffdb4b','#ff5324','#c81b39'], ice:['#e3ffff','#50cfff','#4772ed'],
 cream:['#fffedf','#ffdc79','#f69136'], berry:['#ffadd1','#ed3869','#9c155b'],
 sun:['#fff991','#ffbd0d','#f27513'], aqua:['#acffff','#32dce3','#2073be'],
 night:['#da9bff','#7542c6','#321660'], lilac:['#fff0ff','#d58bff','#7045e9'],
};
const art={};
function draw(id,tone,body){
 const [light,mid,dark]=palette[tone];
 art[id]=`<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 128 128" stroke-linejoin="round" stroke-linecap="round">
 <defs><radialGradient id="gel" cx=".42" cy=".28" r=".78">
 <stop stop-color="${light}"/><stop offset=".6" stop-color="${mid}"/><stop offset=".9" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/></radialGradient>
 <linearGradient id="gold" x2=".3" y2="1"><stop stop-color="#fffaa2"/><stop offset=".48" stop-color="#ffa10a"/><stop offset=".65" stop-color="#fff989"/><stop offset="1" stop-color="#c35b12"/></linearGradient>
 <linearGradient id="wing" x2="0" y2="1"><stop stop-color="white"/><stop offset=".65" stop-color="#ffe8ff"/><stop offset="1" stop-color="#bd94f3"/></linearGradient></defs>${body}</svg>`;
}
// Low silhouettes and grounded poses
draw('venom','purple',path('M5 102Q10 92 28 85C49 72 16 28 40 21Q58 16 61 41Q116 47 115 77Q128 110 113 98Q103 80 99 101C97 120 65 111 56 108Q8 117 5 102Z')+
 oval(96,31,9,10,'#b4f408',3)+oval(113,18,5,5,'#b4f408',2)+oval(40,97,12,7,'#bbf41c',2)+shine(64,55)+face(83,73,-14,'ss','fang'));
const rock=path('M6 91L19 72L40 77L48 98L32 114L12 108Z','#996458')+path('M6 91L28 94L40 77L19 72Z','#d19e7c',2)+line('M28 94L32 114');
draw('stone','sun',path('M22 72L20 39L37 22L87 18L109 39L111 97L60 108L17 94Z')+
 path('M18 58L15 35L45 12L92 18L113 41L102 60L74 48L44 57Z','#886057')+
 path('M15 35L46 33L92 18L45 12Z','#daa584',2)+line('M46 33L44 57M74 48L96 36')+
 path('M29 56L99 45L100 73L66 84L31 72Z',ink)+mirror(path('M36 57L58 66Q42 76 36 57',gold,0))+mirror(rock));
draw('frost','ice',path('M6 91L28 53Q70 21 106 56L123 89L111 105L78 110L57 104L19 108Z')+
 mirror(path('M47 55L24 42L19 20L43 28L55 48Z')+line('M21 23L36 39L26 42',white))+
 path('M45 35L63 6L83 33L66 59Z')+line('M63 9L65 54M47 35L65 42L80 33',white)+shine(40,63)+face(80,76,4,'ss','stern'));
draw('pudding','cream',path('M11 98Q35 86 37 51Q45 28 94 46C119 52 93 76 119 95Q129 113 87 110Q75 119 42 111Q3 118 11 98Z')+
 path('M32 63Q29 30 82 36Q115 40 105 71Q97 80 91 59Q77 68 56 55Q49 53 45 75Q31 91 32 63','#a83819')+
 oval(69,38,21,9,white,2)+line('M70 27Q69 9 88 8')+oval(67,26,13,13,'#ee2042',3)+shine(62,21)+face(71,84,9,'cc','pout'));
// Fast attacks
draw('sprout','mint',path('M11 112Q32 90 34 69C33 28 97 22 111 54C131 98 80 93 62 95Q31 97 11 112Z')+
 path('M66 41Q50 31 23 33Q31 5 62 25Q61 9 95 10Q86 32 69 32Z','#83d717')+oval(15,82,7,5,gel,2)+shine(55,49)+face(85,61,-19,'we','laugh'));
draw('flame','fire',path('M5 100Q22 88 13 54Q31 77 37 43Q40 29 55 22Q49 44 68 28Q83 16 77 6Q115 20 97 44C139 76 108 118 68 110Q53 105 33 112Q39 98 5 100Z')+
 path('M35 77Q36 60 58 49Q80 43 88 26Q94 46 85 52Q104 52 110 72Q73 52 35 77','#ffdf37',0)+shine(54,61)+face(79,76,-11,'ae','grin'));
const bolt=path('M30 8L55 6L40 30L52 28L20 62L28 39L15 42Z',gold);
draw('thunder','sun',path('M15 98Q12 86 44 76C12 51 52 32 81 37Q131 44 107 76Q93 88 115 96Q118 112 75 107Q53 122 15 98Z')+mirror(bolt)+line('M14 81L34 82L21 94L45 91',white,5)+shine(58,47)+face(76,64,12,'wa','grin'));
const blossom=(x,y)=>group(`translate(${x} ${y})`,Array.from({length:5},(_,i)=>group('rotate('+i*72+')',oval(0,-8,6,9,'#ff98ca',1.5))).join('')+oval(0,0,4,4,gold));
draw('sakura','berry',path('M7 66Q19 46 57 47Q20 34 15 22Q53 16 87 46L62 65Z','#aa205f')+
 path('M6 103Q28 86 51 54Q90 20 111 66L122 98Q86 94 61 104Z')+
 path('M28 71Q31 20 74 24L97 41L113 30Q112 56 28 71','#70315d')+line('M30 68Q97 51 111 35',gold,5)+blossom(44,42)+face(84,75,-14,'aa','stern',.9)+oval(16,81,9,4,pink,1));
draw('valkyrie','berry',wing+group('translate(12 -22) rotate(12)',wing)+path('M20 115Q50 91 44 64Q73 25 107 65Q139 115 79 105Q43 101 20 115Z')+
 path('M37 82Q39 48 64 42L40 13Q70 16 82 39Q98 37 106 14L109 58L93 70L78 55Z',gold)+path('M82 44L91 29L100 45L92 59Z')+face(85,81,17,'aa','roar',.9));

// Floating and inverted forms
draw('priest','cream',mirror(wing)+path('M18 102Q37 82 33 56Q35 23 66 26Q99 26 98 66Q100 91 113 99Q109 111 90 103Q85 121 68 108Q44 122 42 103Q25 114 18 102Z')+oval(65,15,28,8,'none',7)+line('M37 15C37 4 93 4 93 15C93 26 37 26 37 15',gold,5)+face(66,55,0,'cc','pout')+mirror(path('M64 83Q62 68 52 79Q36 99 57 95L64 91Z')));
draw('bat','berry',mirror(path('M64 6L34 35Q1 48 9 102Q20 75 30 98L47 62L62 71Z','#58204d')+line('M10 90Q23 53 42 53L30 87','#b84c83'))+
 path('M62 10Q68 35 93 52Q110 72 91 92L93 114L75 101Q50 108 29 114L34 89Q12 69 46 46Z')+oval(62,113,5,8,gel,2)+shine(49,54)+face(64,78,171,'oo','fang'));
draw('mermaid','aqua',path('M61 94C27 106 40 72 30 60Q4 85 29 106C58 132 118 98 110 55Q106 14 65 25C28 33 34 74 61 94Z')+
 path('M30 75Q-3 62 7 33Q27 37 30 55Q32 29 48 23Q55 52 30 75','url(#wing)')+face(79,59,-8,'ow','laugh',.91)+star(57,31,15)+oval(112,18,7,7,gel,2)+line('M44 102Q48 111 54 101Q63 109 68 98',white));
draw('captain','mint',path('M22 48Q95 18 109 52Q121 82 77 99Q45 119 22 110Q11 98 30 96Q27 105 47 95Q59 89 39 83Q14 83 22 48')+
 path('M8 57Q20 34 21 12Q60 36 97 9Q99 30 121 43L111 57Q72 34 15 69Z','#312237')+line('M21 13Q63 37 97 10L103 32',gold,4)+oval(49,35,11,10,white,2)+oval(45,35,3,4,ink)+oval(53,35,3,4,ink)+line('M36 53L65 65')+face(79,66,-7,'ps','sly'));
draw('shadow','night',mirror(path('M34 100Q-2 73 22 52Q33 42 21 22Q50 37 37 62Q30 74 44 78'))+
 path('M6 108Q36 97 39 62Q40 25 74 29Q104 33 108 72L122 99Q113 114 87 107Q67 118 49 106Z')+
 path('M78 7C30 5 42 66 88 41Q54 42 78 7Z',gold)+shine(57,58)+face(76,78,-9,'ss','sly',1.04));
draw('dragonkin','fire',path('M68 73Q29 5 6 33Q24 44 10 76Q36 57 43 89Z','#e83528')+line('M13 32Q44 44 43 75',gold,4)+
 path('M6 94Q42 111 46 68C39 17 113 18 114 55Q107 85 87 86Q88 119 55 109Q14 118 6 94Z')+
 path('M49 44Q30 40 35 10Q40 26 66 28L82 13L78 34Z','#ff8951')+shine(60,46)+face(85,51,-22,'aa','roar',1.1));
draw('aurora','aqua',Array.from({length:5},(_,i)=>group('translate('+(i*17-34)+' '+(-Math.abs(2-i)*6)+')',path('M56 58C28 89 95 85 53 118C110 96 53 77 75 58Z',['#9287ff','#65e6fb','#ff9cdc','#ffd670','#b483f9'][i],1.8))).join('')+
 path('M7 64Q25 16 66 19Q105 19 121 64Q112 76 95 65Q86 81 68 69Q50 82 38 66Q16 79 7 64Z')+
 path('M34 32L33 13L54 21L66 5L80 21L98 13L95 32Q65 16 34 32',gold)+face(65,47,0,'cc','calm')+shine(37,40));
// Props and mechanisms
const wheel=(x,y)=>oval(x,y,12,14,'#6d4950',3)+oval(x,y,6,7,gold,2);
draw('miner','sun',oval(77,54,38,34,gel,3)+path('M25 53Q24 9 69 13Q99 13 113 35L121 37L119 44L25 60Z','#a55324')+oval(85,25,16,16,gold,3)+oval(85,25,9,9,white)+face(82,58,-9,'aa','grin',.84)+
 wheel(29,95)+wheel(91,107)+path('M9 66L114 78L101 100L21 92Z','#88534f')+line('M13 72L108 83','#dca572',5)+oval(32,68,12,10,gel,3)+oval(111,77,10,9,gel,3));
draw('mech','aqua',line('M39 40L24 22',ink,8)+wheel(17,25)+wheel(34,14)+path('M32 82L6 98L20 116L51 94L103 116L115 98L86 81Z',gold)+oval(65,62,46,44,gold,3)+oval(66,55,38,31,gel,3)+shine(47,35)+face(69,50,-7,'eo','laugh')+oval(85,48,14,14,'none',6)+line('M73 48A12 12 0 1 0 97 48A12 12 0 1 0 73 48',gold,4)+wheel(47,91)+line('M41 88L47 94L53 83'));
draw('alchemist','purple',path('M41 37L24 20L51 7L64 32C108 21 140 86 98 104Q36 133 18 94Q3 59 41 37')+line('M21 22L52 7M32 109Q73 121 111 91',gold,8)+
 path('M30 47Q50 29 74 27Q115 22 119 60Q103 76 103 56Q91 93 59 79Q54 105 44 74Q14 88 30 47',gold)+face(70,51,-14,'es','sly')+oval(54,55,12,12,'none',3)+path('M76 62Q90 66 94 56Q94 75 77 68Q62 85 54 70Q64 74 76 62',ink)+star(85,94,12));
draw('archmage','night',oval(66,78,37,33,gel,3)+path('M8 66L33 48Q45 7 93 8L110 37L82 26L94 50Q149 75 87 65Q60 52 8 66Z')+star(58,39,14)+star(109,40,9)+mirror(oval(50,75,6,9,gold,2))+path('M22 82L64 91L108 77L104 106L64 117L26 110Z','#71307f')+line('M23 84L64 94L106 79M64 94V115',gold,4)+path('M64 91Q72 76 91 75L84 86Z',white,1)+oval(94,92,11,10,gel,3));
draw('traveler','lilac',group('rotate(-19 64 64)',path('M31 23H97V105H31Z','#7356aa')+path('M34 19H94Q100 50 71 60Q65 65 79 72Q97 80 94 108H34Q31 86 54 72Q64 65 52 59Q30 49 34 19')+mirror(line('M29 20V107',gold,6))+path('M23 12H104V23H23ZM23 105H104V116H23Z',gold)+face(64,40,0,'oo','pout',.85)+oval(64,76,4,6,white)+shine(53,92)));
draw('echo','lilac',path('M13 58L57 8L111 48L72 116Z')+line('M13 58L87 82L57 8L38 76L111 48',white,2)+face(61,47,-12,'oo','pout')+line('M8 93Q73 84 118 27','#fff4ff',4)+[ [22,92],[105,28] ].map(([x,y])=>oval(x,y,17,15,gel,2)+face(x,y,0,'cc','laugh',.46)).join(''));
draw('genesis','sun',mirror(wing)+oval(64,77,43,36,gel,3)+line('M10 100Q58 114 118 71','#ec79db',6)+line('M10 100Q58 114 118 71',white,2)+face(64,70,-5,'oo','laugh')+star(64,30,24)+star(24,27,8)+star(106,91,9));

const dir='docs/art-sources/';
const hash=data=>createHash('sha256').update(data).digest('hex');
const rows=readFileSync(dir+'manifest.csv','utf8').trimEnd().split(/\r?\n/).filter(row=>!row.startsWith('batch05-battle')&&!row.startsWith('batch05-bg-'));
const heroes=SLIME_CATALOG.slice(1);
const tiles=await Promise.all(heroes.map(async ({id},i)=>({
 input:await sharp(Buffer.from(art[id])).png().toBuffer(),left:i%5*384,top:Math.floor(i/5)*384
})));
const sheet=await sharp({create:{width:1920,height:1920,channels:4,background:'#00000000'}}).composite(tiles).png().toBuffer();
writeFileSync(dir+'batch05-battle.png',sheet);
for(const [i,{id,name}] of heroes.entries()){
 const {left,top}=tiles[i];
 const file='public/assets/hero-'+id+'.png';
 const png=await sharp(sheet).extract({left,top,width:384,height:384}).resize(128).png({palette:true,quality:98}).toBuffer();
 writeFileSync(file,png);
 rows.push(['batch05-battle.png',hash(sheet),1+Math.floor(i/5),1+i%5,'hero-'+id,name,file,hash(png),left,top,384,384,128,'待提交'].join(','));
}
for(const [id,name] of Object.entries({'magma-cavern':'炽热熔岩','shadow-ruins':'幽暗古堡','frost-peak':'凛冬雪原'})){
 const svg=landscape(id), source='batch05-bg-'+id+'.svg',file='public/assets/bg-'+id+'.webp';
 writeFileSync(dir+source,svg);
 const data=await sharp(Buffer.from(svg)).webp({lossless:true}).toBuffer();
 writeFileSync(file,data);
 rows.push([source,hash(svg),1,1,'bg-'+id,name,file,hash(data),0,0,1080,920,'1080x920','待提交'].join(','));
}
writeFileSync(dir+'manifest.csv',rows.join('\n')+'\n');
