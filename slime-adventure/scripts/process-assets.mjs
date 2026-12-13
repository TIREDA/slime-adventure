import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

/**
 * 基于边界 BFS Flood-Fill 的精准去白底算法：
 * 1. 只从图像四条外边界向内泛洪移除纯白/近白背景，绝对不会误伤角色内部眼睛高光与白色细节。
 * 2. 对紧邻透明区域的 1~2px 边缘像素做抗锯齿羽化与去白边（de-fringe）。
 * 3. 自动裁剪空白边界并高质量缩放到目标高度。
 */
async function cutoutSprite(inputPath, outputName, targetHeight) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const visited = new Uint8Array(width * height);
  const bgMask = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const isNearWhite = (idx) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return r >= 225 && g >= 225 && b >= 225 && maxC - minC <= 28;
  };

  const push = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNearWhite(idx)) {
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // 从四条边入队
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }

  // BFS 泛洪外部背景
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  // 清除外部背景 alpha
  for (let i = 0; i < width * height; i++) {
    if (bgMask[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // 抗锯齿边缘柔化与去白边（针对紧邻背景的 1~2px 亮灰白边缘）
  for (let pass = 0; pass < 2; pass++) {
    const toSoften = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;

        const touchesTransparent =
          data[((y - 1) * width + x) * 4 + 3] === 0 ||
          data[((y + 1) * width + x) * 4 + 3] === 0 ||
          data[(y * width + (x - 1)) * 4 + 3] === 0 ||
          data[(y * width + (x + 1)) * 4 + 3] === 0;

        if (!touchesTransparent) continue;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (luma > 185 && sat < 38) {
          toSoften.push({ p, luma });
        }
      }
    }
    for (const item of toSoften) {
      if (item.luma > 215) {
        data[item.p + 3] = 0;
      } else {
        const alpha = Math.max(0, Math.min(255, Math.round(((225 - item.luma) / 40) * 255)));
        data[item.p + 3] = Math.min(data[item.p + 3], alpha);
      }
    }
  }

  // 计算紧致外接框
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const pad = 6;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cropW = Math.min(width - left, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - top, maxY - minY + 1 + pad * 2);

  const outPath = path.join(OUT_DIR, outputName);
  await sharp(data, { raw: { width, height, channels: 4 } })
    .extract({ left, top, width: cropW, height: cropH })
    .resize({ height: targetHeight, kernel: 'lanczos3' })
    .png({ compressionLevel: 8 })
    .toFile(outPath);

  console.log(`Processed sprite -> ${outPath} (crop ${cropW}x${cropH})`);
}

/**
 * 将横版背景做水平镜像拼接，形成 100% 无接缝循环滚动的宽幅贴图
 */
async function buildSeamlessBackground(inputPath, outputName) {
  const tileW = 960;
  const tileH = 540;

  const normalBuf = await sharp(inputPath)
    .resize(tileW, tileH, { fit: 'cover', position: 'center' })
    .toBuffer();

  const flippedBuf = await sharp(normalBuf).flop().toBuffer();

  const outPath = path.join(OUT_DIR, outputName);
  await sharp({
    create: {
      width: tileW * 2,
      height: tileH,
      channels: 3,
      background: { r: 20, g: 40, b: 30 },
    },
  })
    .composite([
      { input: normalBuf, left: 0, top: 0 },
      { input: flippedBuf, left: tileW, top: 0 },
    ])
    .webp({ quality: 88 })
    .toFile(outPath);

  console.log(`Processed seamless background -> ${outPath}`);
}

const [bgPath, slimePath, goblinPath, bossPath] = process.argv.slice(2);
await buildSeamlessBackground(bgPath, 'bg-forest.webp');
await cutoutSprite(slimePath, 'hero-slime.png', 240);
await cutoutSprite(goblinPath, 'monster-goblin.png', 230);
await cutoutSprite(bossPath, 'boss-goblin-king.png', 340);
console.log('All assets processed successfully!');
