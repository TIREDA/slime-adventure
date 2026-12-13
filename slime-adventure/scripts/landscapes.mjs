// A 540-unit repeating panorama. Keep the walking lane around y=381 clear.
export function landscape(id) {
  const lava=id==='magma-cavern', snow=id==='frost-peak';
  let seed=520;
  const rand=n=>(seed=seed*16807%2147483647)/2147483647*n;
  const [sky,haze,far,mid,near,rim,road,base,light]=lava
    ? ['28132f','ff8f39','ad3940','6e2436','381932','ffb347','9a4541','37182b','fff482']
    : snow ? ['2760b3','b8f9ff','88badf','5686bd','244278','ffffff','d8fcff','517abe','fffce1']
    : ['171331','c47fea','67468f','423269','231c43','ba98f7','645484','241e42','8afaff'];
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="920" viewBox="0 0 540 460">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#${sky}"/><stop offset=".85" stop-color="#${haze}"/></linearGradient>
  <linearGradient id="stone" x2="0" y2="1"><stop stop-color="#${road}"/><stop offset="1" stop-color="#${base}"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#${light}" stop-opacity=".64"/><stop offset="1" stop-color="#${light}" stop-opacity="0"/></radialGradient></defs>
  <path d="M0 0H540V360H0Z" fill="url(#sky)"/>`;
  function p(d,c,a=1){svg+='<path d="'+d+'" fill="'+(c.startsWith('url')?c:'#'+c)+'" opacity="'+a+'"/>\n'}
  function dot(x,y,r,c,a=1){svg+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c==='glow'?'url(#glow)':'#'+c}" opacity="${a}"/>`}
  function at(x,y,s,paint){
    svg+=`<g transform="translate(${x} ${y}) scale(${s})">`;
    paint();
    svg+='</g>\n';
  }
  if(!lava){
    dot(361,119,112,'glow');dot(361,119,snow?27:44,light);
    if(!snow) for(const [x,y,r] of [[340,103,8],[328,118,4],[376,143,13]])dot(x,y,r,far,.2);
  }
  for(let i=0;i<95;i++)dot(4+rand(532),rand(320),.4+rand(1.4),light,.7);
  for(let i=0;i<14;i++)at(67+rand(401),65+rand(210),.4+rand(.6),()=>p('M-65 0Q-60 -5 -30 -5Q-12 -22 8 -10Q19 -32 38 -6L66 0Z',haze,.33));
  for(let j=0;j<2;j++){
    const count=j?6:9, step=540/count;
    for(let i=0;i<count;i++){
      const x=i*step,y=210+j*48,h=38+rand(100);
      p(`M${x} ${y}l${step*.38} -${h} ${step*.62} ${h}V354H${x}Z`,j?mid:far);
      p(`M${x} ${y}l${step*.38} -${h} -${step*.12} ${h*.64} 5 -3Z`,haze,.36);
      if(snow)p(`M${x+step*.38} ${y-h}l${step*.25} ${h*.4} -10 -6 -6 12 -5 -10 -${step*.13} 9Z`,rim,.88);
    }
  }
  if(lava){
    for(let i=0;i<12;i++)at(i*45,0,1,()=>{
      const h=40+rand(91);
      p(`M0 0H46V57L26 ${h}L15 50L8 ${h+30}L0 56Z`,near);
      p(`M26 ${h}L31 46L46 0V57Z`,mid);
    });
    for(const x of [76,248,447])at(x,145+rand(47),1,()=>{
      p('M-81 153L-46 47L-25 27L-21 0H23L30 24L50 56L84 154Z',near);
      p('M-22 0H23L19 43L34 49L26 69L52 140H-28L-11 88L-17 50L-5 31Z','ff5821');
      p('M-24 0H24L16 12L5 6L5 46L20 54L14 84L16 56L-1 51L-5 8L-15 12Z',light);
      dot(0,0,64,'glow');
    });
    p('M0 282H540V352H0Z','ff6a21');
    for(let i=0;i<65;i++)at(35+rand(468),282+rand(57),rand(1),()=>p('M-31 0L20 -3L32 0Z',light));
  } else if(!snow){
    for(const [x,y,s] of [[75,284,.8],[435,305,1],[190,282,1.32],[265,288,.87],[131,293,.68]])at(x,y,s,()=>{
      p('M-32 36V-100H32V36Z',mid);
      p('M-30 36V-100H5V36Z',near);
      p('M-40 -95L-25 -109L0 -180L25 -109L40 -95Z',near);
      p('M0 -180L25 -109L40 -95H18Z',far);
      p('M0 -176V-196L30 -189L0 -184Z','ce477f');
      p('M-34 -94H34V-89H-34ZM-34 -38H34V-34H-34Z',far);
      for(const x of [-16,3,18])at(x,-51,.8,()=>{
        p('M-4 0V-19L0 -27L4 -19V0Z',light);dot(0,-9,16,'glow');
      });
      p('M-9 30V-7Q0 -28 9 -7V30Z',sky);
    });
    for(let i=0;i<10;i++)at(i*54,246,1,()=>{
      p('M0 90V0H55V90H47V41Q28 -12 8 41V90Z',near);
      p('M0 0H55V4H0Z',far);
    });
  } else {
    for(let i=0;i<33;i++)at(24+rand(492),269+rand(62),.25+rand(.75),()=>{
      p('M0 -114L-16 -71L-11 -72L-24 -40L-16 -43L-32 -8L0 0L32 -8L15 -43L24 -40L11 -72L16 -71Z',near);
      p('M0 -114L-16 -71L0 -81L13 -74ZM-11 -72L-24 -40L-3 -51L23 -41L0 -60ZM-15 -42L-32 -9L0 -25L22 -13L-4 -37Z',rim);
    });
  }
  for(const y of [318,428]){
    if(y===318){
      p('M0 320H540V460H0Z','url(#stone)');
      p('M0 322H540V330H0Z',rim);
      for(let i=0;i<100;i++)at(22+rand(494),335+rand(90),.2+rand(.8),()=>p('M-20 0L-3 -3L21 0L3 2Z',i%3?rim:base,.32));
    }
    for(let i=0;i<18;i++)at(i*30,y,1,()=>{
      const h=5+rand(y===318?20:15);
      p(`M0 0L6 -${h}L21 -${h+3}L31 0V33H0Z`,y===318?mid:near);
      p(`M0 0L6 -${h}L21 -${h+3}L31 0L18 -${h-4}Z`,rim);
      p(`M0 0L18 -${h-4}L12 11L0 17Z`,near,.45);
    });
    for(const x of (y===318?[33,318,498]:[78,252,468]))at(x,y+9,y===318?1:.7,()=>{
      p('M-16 0L-27 -33L-8 -25L0 -60L12 -19L26 -27L16 0Z',near);
      p('M-11 -2L0 -56L8 -18L1 -6L-5 -18Z',lava?'ff5821':rim);
      p('M0 -56L8 -18L0 -23Z',light);dot(0,-30,35,'glow');
    });
  }
  return svg+'</svg>';
}
