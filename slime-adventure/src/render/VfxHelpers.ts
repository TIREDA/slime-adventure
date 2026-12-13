import { Graphics, Sprite, Text, TextStyle, Texture } from 'pixi.js';

const NORMAL_DAMAGE_STYLE = new TextStyle({
  fontFamily: 'system-ui, -apple-system, sans-serif',
  fontSize: 23,
  fontWeight: '900',
  fill: 0xffffff,
  stroke: { color: 0x1e110a, width: 5 },
  dropShadow: { color: 0x000000, alpha: 0.45, blur: 4, distance: 2 },
});

const CRIT_DAMAGE_STYLE = new TextStyle({
  fontFamily: 'system-ui, -apple-system, sans-serif',
  fontSize: 35,
  fontWeight: '900',
  fill: 0xfef08a,
  stroke: { color: 0x9a3412, width: 7 },
  dropShadow: { color: 0x000000, alpha: 0.45, blur: 4, distance: 2 },
});

const MAX_TEXT_POOL = 48;
const MAX_SPRITE_POOL = 120;
const MAX_COIN_POOL = 48;

/**
 * 轻量对象池：复用高频伤害飘字、粒子精灵与金币图形，减少战斗高峰期 GC 与 TextStyle 重建。
 */
export class VfxObjectPools {
  private textPool: Text[] = [];
  private spritePool: Sprite[] = [];
  private coinPool: Graphics[] = [];

  public acquireDamageText(label: string, isCrit: boolean): Text {
    const style = isCrit ? CRIT_DAMAGE_STYLE : NORMAL_DAMAGE_STYLE;
    const text = this.textPool.pop();
    if (text) {
      text.text = isCrit ? `★ ${label}!` : label;
      text.style = style;
      text.alpha = 1;
      text.scale.set(isCrit ? 1.7 : 1);
      text.visible = true;
      return text;
    }
    const created = new Text({
      text: isCrit ? `★ ${label}!` : label,
      style,
    });
    created.anchor.set(0.5);
    if (isCrit) created.scale.set(1.7);
    return created;
  }

  public releaseDamageText(text: Text): void {
    text.parent?.removeChild(text);
    if (this.textPool.length < MAX_TEXT_POOL) {
      text.visible = false;
      this.textPool.push(text);
    } else {
      text.destroy();
    }
  }

  public acquireParticleSprite(texture: Texture): Sprite {
    const sprite = this.spritePool.pop();
    if (sprite) {
      sprite.texture = texture;
      sprite.tint = 0xffffff;
      sprite.alpha = 1;
      sprite.rotation = 0;
      sprite.blendMode = 'normal';
      sprite.scale.set(1);
      sprite.visible = true;
      return sprite;
    }
    const created = new Sprite(texture);
    created.anchor.set(0.5);
    return created;
  }

  public releaseParticleSprite(sprite: Sprite): void {
    sprite.parent?.removeChild(sprite);
    if (this.spritePool.length < MAX_SPRITE_POOL) {
      sprite.visible = false;
      this.spritePool.push(sprite);
    } else {
      sprite.destroy();
    }
  }

  public acquireCoinGfx(): Graphics {
    const gfx = this.coinPool.pop();
    if (gfx) {
      gfx.alpha = 1;
      gfx.visible = true;
      return gfx;
    }
    const created = new Graphics();
    created.circle(0, 0, 8).fill({ color: 0xfacc15 }).stroke({ width: 2.5, color: 0x92400e });
    created.circle(-2, -2, 2.5).fill({ color: 0xfef9c3 });
    return created;
  }

  public releaseCoinGfx(gfx: Graphics): void {
    gfx.parent?.removeChild(gfx);
    if (this.coinPool.length < MAX_COIN_POOL) {
      gfx.visible = false;
      this.coinPool.push(gfx);
    } else {
      gfx.destroy();
    }
  }

  public destroyAll(): void {
    for (const t of this.textPool) t.destroy();
    for (const s of this.spritePool) s.destroy();
    for (const c of this.coinPool) c.destroy();
    this.textPool = [];
    this.spritePool = [];
    this.coinPool = [];
  }
}

export function buildJaggedPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    pts.push({
      x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 34,
      y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 26,
    });
  }
  pts.push({ x: x2, y: y2 });
  return pts;
}

export function strokePolyline(
  gfx: Graphics,
  pts: Array<{ x: number; y: number }>,
  width: number,
  color: number,
  alpha: number
): void {
  if (pts.length < 2) return;
  gfx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    gfx.lineTo(pts[i].x, pts[i].y);
  }
  gfx.stroke({ width, color, alpha, cap: 'round', join: 'round' });
}
