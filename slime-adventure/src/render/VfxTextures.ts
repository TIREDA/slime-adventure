import { Texture } from 'pixi.js';

export interface VfxTexturePack {
  softGlow: Texture;
  softShadow: Texture;
  starburst: Texture;
  smokePuff: Texture;
  slashArc: Texture;
  meteorRock: Texture;
  iceSpike: Texture;
  magicOrb: Texture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function createSoftGlow(): Texture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.82)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0.2)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return Texture.from(canvas);
}

/**
 * 羽化柔和接触阴影：让角色稳稳“踩实”在草地上，消除贴纸漂浮感
 */
function createSoftShadow(): Texture {
  const [canvas, ctx] = makeCanvas(128, 48);
  ctx.save();
  ctx.scale(1, 48 / 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(8, 22, 12, 0.72)');
  grad.addColorStop(0.55, 'rgba(10, 26, 14, 0.36)');
  grad.addColorStop(1, 'rgba(10, 26, 14, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return Texture.from(canvas);
}

/**
 * 闪耀十字星芒（用于暴击、魔法命中与宝石反光）
 */
function createStarburst(): Texture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const cx = 32;
  const cy = 32;

  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.45, 'rgba(255,255,255,0.45)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 30 : 5.5;
    const angle = (i * Math.PI) / 4;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  return Texture.from(canvas);
}

/**
 * 柔和烟尘团（用于走路扬尘、Boss 砸地、陨石爆炸烟雾）
 */
function createSmokePuff(): Texture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const blobs = [
    { x: 32, y: 32, r: 22 },
    { x: 22, y: 36, r: 15 },
    { x: 42, y: 34, r: 16 },
    { x: 31, y: 22, r: 15 },
  ];
  for (const b of blobs) {
    const grad = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.r);
    grad.addColorStop(0, 'rgba(255,250,240,0.85)');
    grad.addColorStop(0.65, 'rgba(235,220,200,0.4)');
    grad.addColorStop(1, 'rgba(235,220,200,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
  return Texture.from(canvas);
}

/**
 * 凌厉月牙渐变挥砍刀光
 */
function createSlashArc(): Texture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.save();
  ctx.translate(64, 64);

  // 外层发光柔边
  ctx.beginPath();
  ctx.arc(0, 0, 48, -Math.PI * 0.72, Math.PI * 0.34, false);
  ctx.arc(-10, 4, 42, Math.PI * 0.32, -Math.PI * 0.7, true);
  ctx.closePath();

  const grad = ctx.createLinearGradient(-40, -50, 40, 48);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.75, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0.1)');
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 12;
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  return Texture.from(canvas);
}

/**
 * 熔岩裂纹燃烧陨石贴图
 */
function createMeteorRock(): Texture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const cx = 64;
  const cy = 64;

  // 外圈灼热火焰光晕
  const aura = ctx.createRadialGradient(cx, cy, 18, cx, cy, 62);
  aura.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  aura.addColorStop(0.45, 'rgba(249, 115, 22, 0.75)');
  aura.addColorStop(0.78, 'rgba(220, 38, 38, 0.3)');
  aura.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 128, 128);

  // 不规则火山岩内核
  ctx.beginPath();
  const pts = 11;
  for (let i = 0; i < pts; i++) {
    const angle = (i / pts) * Math.PI * 2;
    const rad = 26 + ((i * 19) % 7);
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const rockGrad = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 34);
  rockGrad.addColorStop(0, '#fef08a');
  rockGrad.addColorStop(0.42, '#ea580c');
  rockGrad.addColorStop(0.78, '#7c2d12');
  rockGrad.addColorStop(1, '#29150e');
  ctx.fillStyle = rockGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fb923c';
  ctx.stroke();

  // 岩浆裂缝高光
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 8);
  ctx.lineTo(cx + 2, cy + 4);
  ctx.lineTo(cx + 15, cy - 5);
  ctx.moveTo(cx + 2, cy + 4);
  ctx.lineTo(cx - 6, cy + 16);
  ctx.stroke();

  return Texture.from(canvas);
}

/**
 * 晶莹折射冰晶尖刺贴图
 */
function createIceSpike(): Texture {
  const [canvas, ctx] = makeCanvas(72, 128);

  // 外层冷光
  const glow = ctx.createRadialGradient(36, 72, 4, 36, 72, 46);
  glow.addColorStop(0, 'rgba(186, 230, 253, 0.7)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 72, 128);

  // 主棱柱左亮面
  const leftGrad = ctx.createLinearGradient(16, 12, 36, 122);
  leftGrad.addColorStop(0, '#ffffff');
  leftGrad.addColorStop(0.35, '#bae6fd');
  leftGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(36, 10);
  ctx.lineTo(14, 118);
  ctx.lineTo(36, 124);
  ctx.closePath();
  ctx.fill();

  // 主棱柱右折射暗面
  const rightGrad = ctx.createLinearGradient(36, 12, 58, 122);
  rightGrad.addColorStop(0, '#e0f2fe');
  rightGrad.addColorStop(0.5, '#38bdf8');
  rightGrad.addColorStop(1, '#0369a1');
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(36, 10);
  ctx.lineTo(58, 118);
  ctx.lineTo(36, 124);
  ctx.closePath();
  ctx.fill();

  // 中脊高光线
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, 12);
  ctx.lineTo(36, 120);
  ctx.stroke();

  return Texture.from(canvas);
}

/**
 * 魔法能量弹球（带核芯高光与外层柔光）
 */
function createMagicOrb(): Texture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return Texture.from(canvas);
}

export function createVfxTexturePack(): VfxTexturePack {
  return {
    softGlow: createSoftGlow(),
    softShadow: createSoftShadow(),
    starburst: createStarburst(),
    smokePuff: createSmokePuff(),
    slashArc: createSlashArc(),
    meteorRock: createMeteorRock(),
    iceSpike: createIceSpike(),
    magicOrb: createMagicOrb(),
  };
}
