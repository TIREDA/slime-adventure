import { GachaPullResult } from '../core/CollectionSystem';
import { PoolType, RARITY_MAP } from '../data/catalog';
import { collectionArt } from './collectionArt';

const POOL_LABELS: Record<PoolType, string> = {
  equip: '装备召唤殿堂',
  skill: '技能召唤殿堂',
  companion: '同伴召唤殿堂',
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function generateSummonReportCard(params: {
  pool: PoolType;
  items: GachaPullResult[];
  stageLabel: string;
}): Promise<string> {
  const { pool, items, stageLabel } = params;
  const W = 720;
  const H = 980;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 排序找到最高光物品
  const sorted = [...items].sort((a, b) => {
    const ra = RARITY_MAP[a.rarity].order + (a.isAncient ? 10 : 0);
    const rb = RARITY_MAP[b.rarity].order + (b.isAncient ? 10 : 0);
    return rb - ra;
  });
  const top = sorted[0];
  const rarity = RARITY_MAP[top.rarity];

  // 1. 背景渐变
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#1e1035');
  bg.addColorStop(0.5, '#2b1448');
  bg.addColorStop(1, '#140c24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 顶部光晕
  const glow = ctx.createRadialGradient(W / 2, 340, 20, W / 2, 340, 320);
  glow.addColorStop(0, top.isAncient || top.rarity === 'exotic' ? 'rgba(244, 114, 182, 0.38)' : 'rgba(239, 68, 68, 0.34)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 外框描边
  ctx.strokeStyle = top.isAncient ? '#f9a8d4' : rarity.border;
  ctx.lineWidth = 4;
  roundRect(ctx, 22, 22, W - 44, H - 44, 32);
  ctx.stroke();

  // 星点装饰
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 197 + 43) % (W - 80)) + 40;
    const sy = ((i * 271 + 89) % (H - 80)) + 40;
    const sr = (i % 3) + 1;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 顶部标题与进度
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('史莱姆大冒险 · 欧皇战报', W / 2, 90);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${POOL_LABELS[pool]} · 冒险进度 ${stageLabel}`, W / 2, 128);

  // 3. 中央高光展示框
  roundRect(ctx, 130, 178, W - 260, 410, 34);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  ctx.strokeStyle = top.isAncient ? '#f472b6' : rarity.border;
  ctx.lineWidth = 3;
  ctx.stroke();

  // 品质印章
  const stampText = top.isAncient
    ? `太古变异 · ${rarity.name}`
    : `${rarity.name}出货`;
  ctx.fillStyle = top.isAncient ? '#f9a8d4' : rarity.color;
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(stampText, W / 2, 232);

  // 图标绘制
  const artImg = await loadImage(collectionArt(top.pool, top.id));
  if (artImg) {
    ctx.drawImage(artImg, W / 2 - 110, 265, 220, 220);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText(POOL_LABELS[pool], W / 2, 390);
  }

  // 名称与标签
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(top.name, W / 2, 535);

  const badges: string[] = [];
  if (top.isWishlistHit) badges.push('心愿单命中');
  if (top.isNew) badges.push('图鉴新解锁');
  if (top.isFakeout) badges.push('伪装反转蜕变');
  if (badges.length > 0) {
    ctx.fillStyle = '#fef08a';
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(badges.join('  ·  '), W / 2, 570);
  }

  // 4. 本次战绩摘要面板
  const mythicCount = items.filter((i) => RARITY_MAP[i.rarity].order >= 5).length;
  const legendCount = items.filter((i) => RARITY_MAP[i.rarity].order === 4).length;
  const ancientCount = items.filter((i) => i.isAncient).length;

  roundRect(ctx, 64, 625, W - 128, 210, 24);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(`本次召唤 ${items.length} 连战绩`, W / 2, 675);

  const stats = [
    { label: '传说 (金)', val: `${legendCount}` },
    { label: '神话以上', val: `${mythicCount}` },
    { label: '太古变异', val: `${ancientCount}` },
  ];
  stats.forEach((s, idx) => {
    const cx = 165 + idx * 195;
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 38px system-ui, -apple-system, sans-serif';
    ctx.fillText(s.val, cx, 745);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(s.label, cx, 780);
  });

  // 5. 底部日期
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = '500 17px system-ui, -apple-system, sans-serif';
  ctx.fillText(`生成于 ${stamp} · Slime Adventure`, W / 2, 912);

  return canvas.toDataURL('image/png');
}
