import { Graphics } from 'pixi.js';
import type { ProjectileEntity } from '../core/BattleEngine';

const TEMPLATE_COLORS: Record<string, number> = {
  sword_wave: 0x38bdf8,
  thunder_lance: 0x7dd3fc,
  meteor: 0xf97316,
  arcane_star: 0xc084fc,
  ice_blade: 0x67e8f9,
  poison_needle: 0xa3e635,
  fireball: 0xfb923c,
  laser: 0xfef08a,
};

export function getProjectileAccentColor(template?: string, isCrit = false): number {
  if (isCrit) return 0xfacc15;
  return (template && TEMPLATE_COLORS[template]) || 0x4ade80;
}

/**
 * 按 ProjectileTemplate 差异化绘制战斗舞台弹道与 Bloom 泛光通道。
 */
export function drawProjectile(
  gfx: Graphics,
  bloomGfx: Graphics,
  p: ProjectileEntity,
  py: number,
  elapsedSec: number
): void {
  const color = p.isCrit ? 0xfacc15 : p.template ? TEMPLATE_COLORS[p.template] ?? p.color : p.color;
  const scale = p.isCrit ? 1.25 : 1;

  switch (p.template) {
    case 'sword_wave': {
      const h = 15 * scale;
      const w = 18 * scale;
      bloomGfx
        .moveTo(p.x - w, py - h)
        .quadraticCurveTo(p.x + w * 0.75, py, p.x - w, py + h)
        .stroke({ width: 8 * scale, color, alpha: 0.7, cap: 'round' });
      gfx
        .moveTo(p.x - w, py - h)
        .quadraticCurveTo(p.x + w * 0.75, py, p.x - w, py + h)
        .stroke({ width: 4 * scale, color, alpha: 0.95, cap: 'round' });
      gfx
        .moveTo(p.x - w * 0.65, py - h * 0.75)
        .quadraticCurveTo(p.x + w * 0.65, py, p.x - w * 0.65, py + h * 0.75)
        .stroke({ width: 1.8 * scale, color: 0xffffff, alpha: 0.95, cap: 'round' });
      return;
    }

    case 'thunder_lance': {
      const len = 34 * scale;
      const jitter = Math.sin(elapsedSec * 60 + p.id) * 3.5;
      bloomGfx
        .moveTo(p.x - len, py + jitter)
        .lineTo(p.x - len * 0.55, py - 4.5 * scale)
        .lineTo(p.x - len * 0.25, py + 3.5 * scale)
        .lineTo(p.x + 8 * scale, py)
        .stroke({ width: 7 * scale, color, alpha: 0.75, cap: 'round', join: 'round' });
      gfx
        .moveTo(p.x - len, py + jitter)
        .lineTo(p.x - len * 0.55, py - 4.5 * scale)
        .lineTo(p.x - len * 0.25, py + 3.5 * scale)
        .lineTo(p.x + 8 * scale, py)
        .stroke({ width: 3 * scale, color: 0xffffff, alpha: 0.98, cap: 'round', join: 'round' });
      gfx
        .poly([p.x + 11 * scale, py, p.x + 1, py - 4 * scale, p.x + 3, py, p.x + 1, py + 4 * scale])
        .fill({ color });
      return;
    }

    case 'meteor': {
      const r = 9.5 * scale;
      bloomGfx
        .moveTo(p.x - 32 * scale, py - 3)
        .lineTo(p.x, py)
        .stroke({ width: r * 2.2, color: 0xf97316, alpha: 0.75, cap: 'round' });
      bloomGfx.circle(p.x, py, r * 1.9).fill({ color: 0xef4444, alpha: 0.75 });
      gfx.circle(p.x - 10 * scale, py, r * 0.65).fill({ color: 0xfb923c, alpha: 0.8 });
      gfx.circle(p.x, py, r).fill({ color: 0x7c2d12 }).stroke({ width: 2.2, color: 0xfacc15 });
      gfx.circle(p.x + 2, py - 2, r * 0.42).fill({ color: 0xfef08a, alpha: 0.95 });
      return;
    }

    case 'arcane_star': {
      const outer = 10.5 * scale;
      const inner = 4 * scale;
      const rot = elapsedSec * 12 + p.id;
      const pts: number[] = [];
      for (let i = 0; i < 8; i++) {
        const a = rot + (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? outer : inner;
        pts.push(p.x + Math.cos(a) * rad, py + Math.sin(a) * rad);
      }
      bloomGfx
        .moveTo(p.x - 24 * scale, py)
        .lineTo(p.x, py)
        .stroke({ width: 9 * scale, color, alpha: 0.6, cap: 'round' });
      bloomGfx.circle(p.x, py, outer * 1.45).fill({ color, alpha: 0.7 });
      gfx.poly(pts).fill({ color });
      gfx.circle(p.x, py, inner * 0.75).fill({ color: 0xffffff, alpha: 0.96 });
      return;
    }

    case 'ice_blade': {
      const len = 15 * scale;
      const halfH = 5.5 * scale;
      bloomGfx
        .moveTo(p.x - 24 * scale, py)
        .lineTo(p.x + len * 0.5, py)
        .stroke({ width: 10 * scale, color, alpha: 0.7, cap: 'round' });
      gfx
        .poly([p.x + len, py, p.x, py - halfH, p.x - len * 0.85, py, p.x, py + halfH])
        .fill({ color })
        .stroke({ width: 1.5, color: 0xffffff, alpha: 0.9 });
      gfx
        .poly([p.x + len * 0.65, py, p.x, py - halfH * 0.45, p.x - len * 0.4, py, p.x, py + halfH * 0.45])
        .fill({ color: 0xffffff, alpha: 0.9 });
      return;
    }

    case 'poison_needle': {
      const len = 16 * scale;
      bloomGfx
        .moveTo(p.x - 22 * scale, py)
        .lineTo(p.x + len * 0.5, py)
        .stroke({ width: 7 * scale, color, alpha: 0.65, cap: 'round' });
      gfx
        .poly([p.x + len, py, p.x - len * 0.7, py - 3.2 * scale, p.x - len * 0.45, py, p.x - len * 0.7, py + 3.2 * scale])
        .fill({ color });
      gfx.circle(p.x - 16 * scale, py + Math.sin(elapsedSec * 20 + p.id) * 2.5, 2.4 * scale).fill({ color: 0xd9f99d, alpha: 0.85 });
      return;
    }

    case 'fireball': {
      const r = 8.5 * scale;
      const wave = Math.sin(elapsedSec * 26 + p.id) * 2.2;
      bloomGfx
        .moveTo(p.x - 28 * scale, py + wave * 0.4)
        .lineTo(p.x, py)
        .stroke({ width: r * 2.1, color: 0xf97316, alpha: 0.78, cap: 'round' });
      bloomGfx.circle(p.x, py, r * 1.85).fill({ color: 0xfb923c, alpha: 0.8 });
      gfx.circle(p.x - 11 * scale, py + wave, r * 0.6).fill({ color: 0xef4444, alpha: 0.85 });
      gfx.circle(p.x, py, r).fill({ color: 0xf97316 });
      gfx.circle(p.x + 2, py, r * 0.58).fill({ color: 0xfef08a, alpha: 0.96 });
      return;
    }

    case 'laser': {
      const beamLen = 42 * scale;
      bloomGfx
        .moveTo(p.x - beamLen, py)
        .lineTo(p.x + 8 * scale, py)
        .stroke({ width: 14 * scale, color, alpha: 0.75, cap: 'round' });
      gfx
        .moveTo(p.x - beamLen, py)
        .lineTo(p.x + 8 * scale, py)
        .stroke({ width: 6 * scale, color, alpha: 0.95, cap: 'round' });
      gfx
        .moveTo(p.x - beamLen * 0.88, py)
        .lineTo(p.x + 8 * scale, py)
        .stroke({ width: 2.6 * scale, color: 0xffffff, alpha: 0.98, cap: 'round' });
      return;
    }

    default: {
      const r = p.isCrit ? 10 : p.source === 'hero' ? 7 : 5.8;
      const tailLen = p.isCrit ? 38 : 26;
      bloomGfx
        .moveTo(p.x - tailLen, py)
        .lineTo(p.x, py)
        .stroke({ width: r * 2.2, color: p.color, alpha: 0.75, cap: 'round' });
      bloomGfx.circle(p.x, py, r * 1.9).fill({ color: p.color, alpha: 0.85 });
      gfx
        .moveTo(p.x - tailLen * 0.75, py)
        .lineTo(p.x, py)
        .stroke({ width: r * 1.15, color: p.color, alpha: 0.65, cap: 'round' });
      gfx.circle(p.x, py, r).fill({ color: p.color });
      gfx.circle(p.x + 1, py - 1, r * 0.55).fill({ color: 0xffffff, alpha: 0.96 });
    }
  }
}
