import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/assets/icons');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function slice3x2Sheet(inputPath, names) {
  const meta = await sharp(inputPath).metadata();
  const sheetW = meta.width;
  const sheetH = meta.height;
  const cellW = Math.floor(sheetW / 3);
  const cellH = Math.floor(sheetH / 2);

  for (let idx = 0; idx < 6; idx++) {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const left = col * cellW;
    const top = row * cellH;

    const { data, info } = await sharp(inputPath)
      .extract({ left, top, width: cellW, height: cellH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { width, height } = info;
    const visited = new Uint8Array(width * height);
    const bgMask = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    let head = 0;
    let tail = 0;

    const isNearWhite = (i) => {
      const p = i * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      return r >= 224 && g >= 224 && b >= 224 && maxC - minC <= 32;
    };

    const push = (x, y) => {
      if (x < 0 || x >= width || y < 0 || y >= height) return;
      const i = y * width + x;
      if (visited[i]) return;
      visited[i] = 1;
      if (isNearWhite(i)) {
        bgMask[i] = 1;
        queue[tail++] = i;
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
      const i = queue[head++];
      const x = i % width;
      const y = (i - x) / width;
      push(x + 1, y);
      push(x - 1, y);
      push(x, y + 1);
      push(x, y - 1);
    }

    for (let i = 0; i < width * height; i++) {
      if (bgMask[i]) data[i * 4 + 3] = 0;
    }

    // 边缘柔化去白边
    for (let pass = 0; pass < 2; pass++) {
      const soften = [];
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = y * width + x;
          const p = i * 4;
          if (data[p + 3] === 0) continue;
          const touchesBg =
            data[((y - 1) * width + x) * 4 + 3] === 0 ||
            data[((y + 1) * width + x) * 4 + 3] === 0 ||
            data[(y * width + (x - 1)) * 4 + 3] === 0 ||
            data[(y * width + (x + 1)) * 4 + 3] === 0;
          if (!touchesBg) continue;
          const luma = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          const sat = Math.max(data[p], data[p + 1], data[p + 2]) - Math.min(data[p], data[p + 1], data[p + 2]);
          if (luma > 188 && sat < 36) soften.push({ p, luma });
        }
      }
      for (const item of soften) {
        if (item.luma > 218) data[item.p + 3] = 0;
        else data[item.p + 3] = Math.min(data[item.p + 3], Math.round(((226 - item.luma) / 38) * 255));
      }
    }

    // 找紧致外接框并输出正方形居中 128x128 透明 PNG
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (data[(y * width + x) * 4 + 3] > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const pad = 4;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.max(1, Math.min(width - cx, maxX - minX + 1 + pad * 2));
    const ch = Math.max(1, Math.min(height - cy, maxY - minY + 1 + pad * 2));

    const outPath = path.join(OUT_DIR, `${names[idx]}.png`);
    await sharp(data, { raw: { width, height, channels: 4 } })
      .extract({ left: cx, top: cy, width: cw, height: ch })
      .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: 'lanczos3' })
      .png({ compressionLevel: 8 })
      .toFile(outPath);

    console.log(`Sliced icon -> ${outPath}`);
  }
}

const [statSheet, skillSheet] = process.argv.slice(2);
await slice3x2Sheet(statSheet, ['stat-atk', 'stat-hp', 'stat-hpRegen', 'stat-aspd', 'stat-critRate', 'stat-critDmg']);
await slice3x2Sheet(skillSheet, ['skill-barrage', 'skill-poison', 'skill-lightning', 'skill-frost', 'skill-rage', 'skill-meteor']);
console.log('All 12 icons sliced successfully!');
