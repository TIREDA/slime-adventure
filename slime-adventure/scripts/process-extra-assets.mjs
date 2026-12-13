import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function removeWhiteBgBuffer(inputPath) {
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
    return r >= 224 && g >= 224 && b >= 224 && maxC - minC <= 30;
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

  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  for (let i = 0; i < width * height; i++) {
    if (bgMask[i]) data[i * 4 + 3] = 0;
  }

  // 抗锯齿去白边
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
        const luma = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
        const sat = Math.max(data[p], data[p + 1], data[p + 2]) - Math.min(data[p], data[p + 1], data[p + 2]);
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

  return { data, width, height };
}

async function cutoutSprite(inputPath, outputName, targetHeight) {
  const { data, width, height } = await removeWhiteBgBuffer(inputPath);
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
  console.log(`Processed sprite -> ${outPath}`);
}

async function buildSeamlessForeground(inputPath, outputName) {
  const { data, width, height } = await removeWhiteBgBuffer(inputPath);
  // 只裁取底部草叶有效高度
  let minY = height;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 25) {
        if (y < minY) minY = y;
      }
    }
  }
  const top = Math.max(0, minY - 4);
  const cropH = height - top;
  const tileW = 720;
  const tileH = 112;

  const normalBuf = await sharp(data, { raw: { width, height, channels: 4 } })
    .extract({ left: 0, top, width, height: cropH })
    .resize(tileW, tileH, { fit: 'fill', kernel: 'lanczos3' })
    .png()
    .toBuffer();

  const flippedBuf = await sharp(normalBuf).flop().png().toBuffer();

  const outPath = path.join(OUT_DIR, outputName);
  await sharp({
    create: {
      width: tileW * 2,
      height: tileH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: normalBuf, left: 0, top: 0 },
      { input: flippedBuf, left: tileW, top: 0 },
    ])
    .png({ compressionLevel: 8 })
    .toFile(outPath);
  console.log(`Processed seamless foreground -> ${outPath}`);
}

const [fgPath, dragonPath, owlPath] = process.argv.slice(2);
await buildSeamlessForeground(fgPath, 'fg-foliage.png');
await cutoutSprite(dragonPath, 'comp-dragon.png', 180);
await cutoutSprite(owlPath, 'comp-owl.png', 180);
console.log('Extra assets processed successfully!');
