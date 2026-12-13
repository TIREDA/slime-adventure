import {
  Application,
  Assets,
  BlurFilter,
  ColorMatrixFilter,
  Container,
  Graphics,
  Sprite,
  Text,
  Texture,
  TilingSprite,
} from 'pixi.js';
import { soundFX } from '../audio/SoundFX';
import { BattleEngine, CompanionId, GROUND_Y, HERO_X, MonsterEntity, SkillId } from '../core/BattleEngine';
import { COMPANION_CATALOG, SKILL_CATALOG, companionArt } from '../data/catalog';
import { StageTheme, STAGE_THEMES, getStageMeta } from '../data/stages';
import { SLIME_CATALOG } from '../data/slimes';
import { drawProjectile, getProjectileAccentColor } from './ProjectileRenderer';
import { VfxObjectPools, buildJaggedPoints, strokePolyline } from './VfxHelpers';
import { VfxTexturePack, createVfxTexturePack } from './VfxTextures';

const STAGE_WIDTH = 540;
const STAGE_HEIGHT = 460;
const VISUAL_GROUND_Y = GROUND_Y + 76;
const SKILL_ELEMENT_BY_ID = new Map(SKILL_CATALOG.map((s) => [s.id, s.element]));

interface FloatingTextItem {
  text: Text;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  isCrit: boolean;
}

interface SpriteParticle {
  sprite: Sprite;
  vx: number;
  vy: number;
  vRot: number;
  gravity: number;
  life: number;
  maxLife: number;
  baseScale: number;
  growTo?: number;
}

interface ShockwaveRing {
  gfx: Graphics;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: number;
}

interface CoinDropParticle {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  phase: 'BOUNCE' | 'FLY';
}

interface AmbientMote {
  sprite: Sprite;
  speedX: number;
  bobPhase: number;
  baseY: number;
  baseAlpha: number;
}

interface DyingCorpse {
  sprite: Sprite;
  vx: number;
  vy: number;
  vRot: number;
  life: number;
  maxLife: number;
}

interface MeteorVfx {
  sprite: Sprite;
  glowSprite: Sprite;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  trailTimer: number;
}

interface IceSpikeVfx {
  sprite: Sprite;
  life: number;
  maxLife: number;
  targetScaleY: number;
  baseScaleX: number;
}

interface SlashArcVfx {
  sprite: Sprite;
  life: number;
  maxLife: number;
  startRot: number;
  endRot: number;
  baseScale: number;
}

interface TimedGraphic {
  gfx: Graphics;
  life: number;
  maxLife: number;
  fadeOnly?: boolean;
}

interface MonsterView {
  root: Container;
  shadow: Sprite;
  aura: Graphics | null;
  sprite: Sprite;
  hpBg: Graphics;
  hpFill: Graphics;
  flashFilter: ColorMatrixFilter;
  frostFilter: ColorMatrixFilter;
  baseScale: number;
  dustCooldown: number;
  dropHeight: number;
  dropVel: number;
  hasLanded: boolean;
}

export class StageRenderer {
  private app: Application;
  private engine: BattleEngine;
  private containerEl: HTMLElement;
  private destroyed = false;
  private powerSave = false;
  private unsubscribers: Array<() => void> = [];

  // 镜头根容器（支持中心缩放推拉 + 震屏）
  private cameraPivot = new Container();
  private worldLayer = new Container();
  private bgLayer = new Container();
  private decalLayer = new Container();
  private sunRayLayer = new Container();
  private actorLayer = new Container();
  private vfxLayer = new Container();
  private bloomLayer = new Container();
  private fgLayer = new Container();
  private overlayLayer = new Container();

  private bgTiling: TilingSprite | null = null;
  private fgTiling: TilingSprite | null = null;
  private themeOverlay = new Graphics();
  private vignetteGfx = new Graphics();
  private screenFlashGfx = new Graphics();
  private screenFlashAlpha = 0;

  // Boss 警戒红黑条幅层
  private bossDim = new Graphics();
  private bossWarningTimer = 0;

  private vfxTex!: VfxTexturePack;
  private slimeTex: Texture = Texture.WHITE;
  private heroTextures = new Map<string, Texture>();
  private backgrounds = new Map<string, Texture>();
  private goblinTex: Texture = Texture.WHITE;
  private magmaTex: Texture = Texture.WHITE;
  private shadowTex: Texture = Texture.WHITE;
  private frostTex: Texture = Texture.WHITE;
  private bossTex: Texture = Texture.WHITE;
  private companionTexMap = new Map<CompanionId, Texture>();

  private ambientMotes: AmbientMote[] = [];
  private sunRays: Graphics[] = [];
  private currentThemeId = '';

  private heroContainer = new Container();
  private heroShadow: Sprite | null = null;
  private heroRageAura = new Graphics();
  private heroSprite: Sprite | null = null;
  private heroHpBg = new Graphics();
  private heroHpFill = new Graphics();
  private heroHurtFilter = new ColorMatrixFilter();
  private heroBaseScale = 0.42;
  private heroAttackAnim = 0;
  private heroHurtAnim = 0;

  private companionViews = new Map<CompanionId, { root: Container; baseScale: number; recoil: number }>();
  private monsterViews = new Map<number, MonsterView>();
  private dyingCorpses: DyingCorpse[] = [];
  private projectileGfx = new Graphics();
  private projectileBloomGfx = new Graphics();
  private activeMeteors: MeteorVfx[] = [];
  private iceSpikes: IceSpikeVfx[] = [];
  private slashArcs: SlashArcVfx[] = [];
  private timedGraphics: TimedGraphic[] = [];

  private floatingTexts: FloatingTextItem[] = [];
  private particles: SpriteParticle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private coinDrops: CoinDropParticle[] = [];
  private pools = new VfxObjectPools();

  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hitstopTimer = 0;
  private cameraZoom = 1;
  private elapsed = 0;


  constructor(containerEl: HTMLElement, engine: BattleEngine) {
    this.containerEl = containerEl;
    this.engine = engine;
    this.app = new Application();
  }

  public async init(): Promise<void> {
    await this.app.init({
      width: STAGE_WIDTH,
      height: STAGE_HEIGHT,
      backgroundColor: 0x1b3a2c,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });

    if (this.destroyed) {
      this.app.destroy(true, { children: true });
      return;
    }

    const [
      bgTex,
      fgTex,
      slimeTex,
      goblinTex,
      magmaTex,
      shadowTex,
      frostTex,
      bossTex,
      companionTextures,
      heroTextures,
      backgrounds,
    ] = await Promise.all([
      Assets.load<Texture>('/assets/bg-forest.webp'),
      Assets.load<Texture>('/assets/fg-foliage.png'),
      Assets.load<Texture>('/assets/hero-slime.png'),
      Assets.load<Texture>('/assets/monster-goblin.png'),
      Assets.load<Texture>('/assets/monster-magma.png'),
      Assets.load<Texture>('/assets/monster-shadow.png'),
      Assets.load<Texture>('/assets/monster-frost.png'),
      Assets.load<Texture>('/assets/boss-goblin-king.png'),
      Promise.all(COMPANION_CATALOG.map(async (comp) => {
        const path = comp.spriteAsset ?? `/assets/comp-${comp.id}.png`;
        const texture = await Assets.load<Texture>(path).catch(() =>
          comp.spriteAsset ? null : Assets.load<Texture>(companionArt(comp.id)).catch(() => null)
        );
        return [comp.id, texture] as const;
      })),
      Promise.all(SLIME_CATALOG.filter(s => s.id !== 'emerald').map(async ({ id }) =>
        [id, await Assets.load<Texture>(`/assets/hero-${id}.png`).catch(() => null)] as const
      )),
      Promise.all(STAGE_THEMES.filter(t => t.id !== 'emerald-forest').map(async ({ id }) =>
        [id, await Assets.load<Texture>(`/assets/bg-${id}.webp`).catch(() => null)] as const
      )),
    ]);

    if (this.destroyed) {
      this.app.destroy(true, { children: true });
      return;
    }

    this.vfxTex = createVfxTexturePack();
    this.slimeTex = slimeTex;
    this.heroTextures.set('emerald', slimeTex);
    this.backgrounds.set('emerald-forest', bgTex);
    for (const [id, texture] of heroTextures) {
      if (texture) this.heroTextures.set(id, texture);
    }
    for (const [id, texture] of backgrounds) {
      if (texture) this.backgrounds.set(id, texture);
    }
    this.goblinTex = goblinTex;
    this.magmaTex = magmaTex;
    this.shadowTex = shadowTex;
    this.frostTex = frostTex;
    this.bossTex = bossTex;
    for (const [id, texture] of companionTextures) {
      if (texture) this.companionTexMap.set(id, texture);
    }

    const canvas = this.app.canvas;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.objectFit = 'cover';
    // 竖屏裁切时给左侧同伴和镜头推近留出空间。
    canvas.style.objectPosition = '15% center';
    this.containerEl.innerHTML = '';
    this.containerEl.appendChild(canvas);

    // 居中镜头枢轴，支持平滑推拉与震屏
    this.cameraPivot.position.set(STAGE_WIDTH / 2, STAGE_HEIGHT / 2);
    this.worldLayer.position.set(-STAGE_WIDTH / 2, -STAGE_HEIGHT / 2);
    this.cameraPivot.addChild(this.worldLayer);
    this.app.stage.addChild(this.cameraPivot, this.overlayLayer);

    // 独立 WebGL Bloom 泛光通道（只柔光化魔法与技能特效，角色保持锐利清晰）
    this.bloomLayer.blendMode = 'add';
    this.bloomLayer.alpha = 0.72;
    this.bloomLayer.filters = [new BlurFilter({ strength: 8, quality: 2 })];

    this.worldLayer.addChild(
      this.bgLayer,
      this.decalLayer,
      this.sunRayLayer,
      this.actorLayer,
      this.vfxLayer,
      this.bloomLayer,
      this.fgLayer
    );

    // 1. 中远景无缝手绘森林
    const scaleY = STAGE_HEIGHT / bgTex.height;
    this.bgTiling = new TilingSprite({
      texture: bgTex,
      width: STAGE_WIDTH,
      height: STAGE_HEIGHT,
    });
    this.bgTiling.tileScale.set(scaleY, scaleY);
    this.bgLayer.addChild(this.bgTiling, this.themeOverlay);

    // 2. 2.5D 前景草叶遮挡层
    const fgHeight = 66;
    this.fgTiling = new TilingSprite({
      texture: fgTex,
      width: STAGE_WIDTH,
      height: fgHeight,
    });
    const fgScale = fgHeight / Math.max(1, fgTex.height);
    this.fgTiling.tileScale.set(fgScale, fgScale);
    this.fgTiling.y = STAGE_HEIGHT - fgHeight + 14;
    this.fgTiling.alpha = 0.9;
    this.fgLayer.addChild(this.fgTiling);

    this.initAtmosphere();
    this.initHeroAndCompanions();
    this.vfxLayer.addChild(this.projectileGfx);
    this.bloomLayer.addChild(this.projectileBloomGfx);

    // 暗角与全屏闪光层
    this.vignetteGfx
      .rect(0, 0, STAGE_WIDTH, 26)
      .fill({ color: 0x090d16, alpha: 0.3 })
      .rect(0, STAGE_HEIGHT - 22, STAGE_WIDTH, 22)
      .fill({ color: 0x090d16, alpha: 0.38 });
    this.screenFlashGfx.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill({ color: 0xfef08a, alpha: 0.25 });
    this.screenFlashGfx.alpha = 0;

    this.bossDim.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill({ color: 0x090406, alpha: 0.42 });
    this.bossDim.visible = false;
    this.overlayLayer.addChild(this.vignetteGfx, this.screenFlashGfx, this.bossDim);

    this.bindEngineEvents();
    this.syncTheme(getStageMeta(this.engine.stageIndex).theme);

    this.app.ticker.add((ticker) => {
      const rawDt = Math.min(ticker.deltaMS / 1000, 0.08);
      if (this.powerSave) {
        this.hitstopTimer = 0;
        this.engine.tick(rawDt);
        return;
      }
      if (this.hitstopTimer > 0) {
        // 命中微顿帧：逻辑暂停极短瞬间，镜头与闪光继续微动，大幅放大打击力道
        this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
        this.updateCameraAndOverlays(rawDt);
        return;
      }
      this.engine.tick(rawDt);
      this.renderFrame(rawDt);
    });
  }

  public setPowerSave(enabled: boolean): void {
    this.powerSave = enabled;
    if (this.destroyed) return;
    try {
      this.app.ticker.maxFPS = enabled ? 12 : 0;
    } catch {
      // ignore if app not initialized yet
    }
  }

  public destroy(): void {
    this.destroyed = true;
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
    this.pools.destroyAll();
    try {
      this.app.destroy(true, { children: true });
    } catch {
      // ignore
    }
  }

  private initAtmosphere(): void {
    const rayConfigs = [
      { x: 115, w: 76, alpha: 0.12 },
      { x: 305, w: 100, alpha: 0.14 },
      { x: 515, w: 84, alpha: 0.11 },
    ];
    for (const cfg of rayConfigs) {
      const ray = new Graphics();
      ray.poly([0, 0, cfg.w, 0, cfg.w - 115, STAGE_HEIGHT, -115, STAGE_HEIGHT]).fill({
        color: 0xfef9c3,
        alpha: cfg.alpha,
      });
      ray.blendMode = 'add';
      ray.position.set(cfg.x, 0);
      this.sunRayLayer.addChild(ray);
      this.sunRays.push(ray);
    }

    for (let i = 0; i < 22; i++) {
      const sprite = new Sprite(this.vfxTex.softGlow);
      sprite.anchor.set(0.5);
      sprite.blendMode = 'add';
      sprite.tint = 0xfef08a;
      const scale = 0.14 + Math.random() * 0.24;
      sprite.scale.set(scale);
      const baseY = 26 + Math.random() * 285;
      const baseAlpha = 0.35 + Math.random() * 0.45;
      sprite.alpha = baseAlpha;
      sprite.position.set(Math.random() * STAGE_WIDTH, baseY);
      this.sunRayLayer.addChild(sprite);

      this.ambientMotes.push({
        sprite,
        speedX: 12 + Math.random() * 22,
        bobPhase: Math.random() * Math.PI * 2,
        baseY,
        baseAlpha,
      });
    }
  }

  private initHeroAndCompanions(): void {
    this.heroContainer.position.set(HERO_X, VISUAL_GROUND_Y);

    // 羽化柔和接触阴影（匹配娇小史莱姆）
    const shadow = new Sprite(this.vfxTex.softShadow);
    shadow.anchor.set(0.5, 0.5);
    shadow.position.set(0, 2);
    shadow.scale.set(0.42, 0.36);
    this.heroShadow = shadow;

    const sprite = new Sprite(this.heroTextures.get(this.engine.meta.activeSlimeId) ?? this.slimeTex);
    sprite.anchor.set(0.5, 0.92);
    this.heroBaseScale = 42 / sprite.texture.height;
    sprite.scale.set(this.heroBaseScale);
    this.heroSprite = sprite;

    this.heroHpBg
      .roundRect(-24, -52, 48, 7, 3.5)
      .fill({ color: 0x0f172a, alpha: 0.72 })
      .stroke({ width: 1.5, color: 0x1e293b });
    this.heroHpFill.roundRect(-22, -50, 44, 3, 2).fill({ color: 0x4ade80 });

    this.heroRageAura
      .ellipse(0, 2, 34, 10)
      .stroke({ width: 2.5, color: 0xf43f5e, alpha: 0.9 })
      .ellipse(0, 2, 24, 7)
      .stroke({ width: 2, color: 0xfacc15, alpha: 0.85 });
    this.heroRageAura.blendMode = 'add';
    this.heroRageAura.visible = false;

    this.heroContainer.addChild(shadow, this.heroRageAura, sprite, this.heroHpBg, this.heroHpFill);
    this.actorLayer.addChild(this.heroContainer);
  }

  private createCompanionView(id: CompanionId, _bodyColor: number): { root: Container; baseScale: number; recoil: number } {
    const root = new Container();
    const tex = this.companionTexMap.get(id) ?? this.companionTexMap.get('chicken') ?? this.slimeTex;
    const compSprite = new Sprite(tex);
    compSprite.anchor.set(0.5, 0.5);
    const targetH = id === 'dragon' ? 42 : id === 'owl' ? 38 : 34;
    const baseScale = targetH / Math.max(1, tex.height);
    compSprite.scale.set(baseScale);
    root.addChild(compSprite);
    this.actorLayer.addChild(root);
    return { root, baseScale: 1, recoil: 0 };
  }

  private syncTheme(theme: StageTheme): void {
    // 随小关动态流转昼夜氛围（清晨 / 暖金黄昏 / 萤火微夜），打破固定不变感
    const timePhase = Math.floor((this.engine.stageIndex - 1) / 3) % 3;
    const themeKey = `${theme.id}-${timePhase}`;
    if (this.currentThemeId === themeKey) return;
    this.currentThemeId = themeKey;

    const background = this.backgrounds.get(theme.id) ?? this.backgrounds.get('emerald-forest');
    if (this.bgTiling && background) {
      this.bgTiling.texture = background;
      this.bgTiling.tileScale.set(STAGE_HEIGHT / background.height);
    }
    // 新场景已画入近景，草叶和林间光束仅用于森林。
    const forest = background === this.backgrounds.get('emerald-forest');
    if (this.fgTiling) this.fgTiling.visible = forest;
    for (const ray of this.sunRays) ray.visible = forest;
    this.themeOverlay.clear();
    if (timePhase === 1) {
      // 暖金黄昏氛围
      this.themeOverlay.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill({ color: 0xf59e0b, alpha: 0.16 });
    } else if (timePhase === 2) {
      // 萤火微夜氛围
      this.themeOverlay.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill({ color: 0x1e3a5f, alpha: 0.28 });
    }

    for (const m of this.ambientMotes) {
      m.sprite.tint = timePhase === 2 ? 0xfef08a : theme.accentParticle;
    }
  }

  private bindEngineEvents(): void {
    this.unsubscribers.push(
      this.engine.events.on('heroAttacked', ({ isCrit, projectileTemplate, isDoubleShot }) => {
        this.heroAttackAnim = 1;
        soundFX.playShoot(isCrit, projectileTemplate);
        const accent = getProjectileAccentColor(projectileTemplate, isCrit);
        this.spawnStarBurst(HERO_X + 38, VISUAL_GROUND_Y - 40, accent, isCrit ? 5 : 2);
        if (isDoubleShot) {
          this.spawnStarBurst(HERO_X + 26, VISUAL_GROUND_Y - 50, accent, 3);
        }
      }),
      this.engine.events.on('companionAttacked', ({ id }) => {
        const comp = this.companionViews.get(id);
        if (comp) {
          comp.recoil = 1;
          const compData = this.engine.companions.find((c) => c.id === id);
          this.spawnStarBurst(comp.root.x + 22, comp.root.y, compData?.projectileColor ?? 0x38bdf8, 3);
        }
      }),
      this.engine.events.on('heroDamaged', () => {
        this.heroHurtAnim = 0.16;
      }),
      this.engine.events.on('monsterAttacked', ({ x, y, isBoss }) => {
        this.spawnSlashArc(x - (isBoss ? 56 : 38), y + 4, isBoss ? 1.35 : 0.88, isBoss ? 0xf43f5e : 0xfff7ed);
      }),
      this.engine.events.on('damageDealt', ({ x, y, damage, isCrit, source }) => {
        const vy = y + 26;
        this.spawnDamageText(x, vy - 20, damage.format(), isCrit);
        const burstColor =
          source === 'meteor'
            ? 0xf97316
            : source === 'lightning'
              ? 0x38bdf8
              : source === 'frost'
                ? 0x67e8f9
                : isCrit
                  ? 0xfacc15
                  : 0x86efac;
        this.spawnStarBurst(x, vy + 10, burstColor, isCrit ? 8 : 3);
        this.spawnShockwave(x, vy + 10, burstColor, isCrit ? 58 : 30);
        soundFX.playHit(isCrit);
        if (isCrit) {
          this.triggerShake(0.16, 7);
          this.triggerScreenFlash(0xfef08a, 0.55);
          this.hitstopTimer = Math.max(this.hitstopTimer, 0.028);
          this.cameraZoom = Math.max(this.cameraZoom, 1.03);
        }
      }),
      this.engine.events.on('monsterKilled', ({ id, x, y, isBoss }) => {
        const vy = y + 28;
        this.spawnDyingCorpse(id, x, vy + 24, isBoss);
        this.spawnStarBurst(x, vy, isBoss ? 0xfacc15 : 0xfb923c, isBoss ? 18 : 7);
        this.spawnSmokeRing(x, vy + 20, isBoss ? 12 : 4, isBoss ? 0xfde68a : 0xe7d3b1);
        this.spawnShockwave(x, vy, isBoss ? 0xf43f5e : 0xfb923c, isBoss ? 110 : 54);
        this.spawnCoinDrops(x, vy, isBoss ? 12 : 3);
        soundFX.playCoin();
        if (isBoss) {
          this.hitstopTimer = 0.065;
          this.cameraZoom = 1.07;
          this.triggerShake(0.42, 13);
          this.triggerScreenFlash(0xfef08a, 0.95);
        }
      }),
      this.engine.events.on('skillCast', ({ skillId, targets }) => {
        this.triggerSkillVfx(skillId, targets);
      }),
      this.engine.events.on('slimeUltimate', ({ slimeId, skillName, color, targets, assistSlot }) => {
        if (assistSlot !== undefined) {
          const texture = this.heroTextures.get(slimeId);
          const sprite = this.pools.acquireParticleSprite(texture ?? this.slimeTex);
          sprite.tint = texture ? 0xffffff : color;
          sprite.anchor.set(0.5);
          sprite.position.set(HERO_X + (assistSlot ? 40 : -40), VISUAL_GROUND_Y - 26);
          const scale = 32 / sprite.texture.height;
          sprite.scale.set(scale);
          this.vfxLayer.addChild(sprite);
          this.particles.push({ sprite, vx: 0, vy: -46, gravity: 85, vRot: 0,
            life: 0, maxLife: 0.9, baseScale: scale, growTo: scale * 1.15 });
        }
        this.spawnDamageText(HERO_X, VISUAL_GROUND_Y - (assistSlot === undefined ? 122 : 78 + assistSlot * 22), `${assistSlot === undefined ? "主战" : "助战"} ${skillName}`, true);
        this.triggerScreenFlash(color, 0.45);
        this.cameraZoom = Math.max(this.cameraZoom, 1.04);
        this.spawnShockwave(HERO_X, VISUAL_GROUND_Y - 30, color, 110);
        this.triggerSlimeUltVfx(slimeId, color, targets);
      }),
      this.engine.events.on('relicProc', ({ kind, label, targets }) => {
        this.spawnDamageText(HERO_X + 18, VISUAL_GROUND_Y - 134, label, true);
        if (kind === 'companion_lightning' && targets.length > 0) {
          soundFX.playLightning();
          this.spawnChainLightning(targets);
        } else if (kind === 'coin_volley') {
          soundFX.playCoin();
          this.spawnStarBurst(HERO_X + 32, VISUAL_GROUND_Y - 46, 0xfacc15, 6);
        } else if (kind === 'skill_echo') {
          soundFX.playArcaneResonance();
          this.spawnShockwave(HERO_X, VISUAL_GROUND_Y - 30, 0xc084fc, 95);
        } else if (kind === 'counter_wave') {
          soundFX.playSlash();
          this.spawnShockwave(HERO_X, VISUAL_GROUND_Y - 26, 0xfb923c, 120);
          for (const t of targets) {
            this.spawnSlashArc(t.x, t.y - 10, 1.05, 0xfb923c);
          }
        } else if (kind === 'element_resonance') {
          soundFX.playArcaneResonance();
          this.triggerScreenFlash(0xc084fc, 0.35);
          this.spawnShockwave(HERO_X, VISUAL_GROUND_Y - 30, 0x38bdf8, 105);
          for (const t of targets) {
            this.spawnStarBurst(t.x, t.y, 0xc084fc, 8);
          }
        } else if (kind === 'legion_ult') {
          soundFX.playUpgrade();
          this.triggerScreenFlash(0xfacc15, 0.35);
          this.spawnStarBurst(HERO_X, VISUAL_GROUND_Y - 36, 0xfacc15, 10);
        } else if (kind === 'boss_execute') {
          soundFX.playSlash();
          this.triggerShake(0.18, 7);
          for (const t of targets) {
            this.spawnSlashArc(t.x, t.y - 16, 1.45, 0xf43f5e);
            this.spawnStarBurst(t.x, t.y - 10, 0xf43f5e, 10);
          }
        }
      }),
      this.engine.events.on('randomEncounter', ({ kind, targets }) => {
        if (kind === 'sky_thunder' && targets.length > 0) {
          soundFX.playLightning();
          this.spawnChainLightning(targets);
          this.triggerShake(0.22, 8);
        } else if (kind === 'airdrop') {
          soundFX.playCoin();
          this.spawnCoinDrops(STAGE_WIDTH / 2, 120, 8);
        } else {
          soundFX.playUpgrade();
          this.triggerScreenFlash(0xfef08a, 0.45);
        }
      }),
      this.engine.events.on('bossWarning', () => {
        this.bossDim.visible = true;
        this.bossDim.alpha = 1;
        this.bossWarningTimer = 1.65;
        this.cameraZoom = 1.05;
      }),
      this.engine.events.on('statUpgraded', () => {
        soundFX.playUpgrade();
      })
    );
  }


  private triggerScreenFlash(color: number, alpha: number): void {
    this.screenFlashGfx.clear();
    this.screenFlashGfx.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill({ color, alpha: 0.24 });
    this.screenFlashAlpha = Math.max(this.screenFlashAlpha, alpha);
  }

  private triggerShake(duration: number, intensity: number): void {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private triggerSkillVfx(skillId: SkillId, targets: Array<{ id: number; x: number; y: number }>): void {
    if (targets.length === 0) return;

    if (skillId === 'meteor') {
      soundFX.playMeteor();
      this.triggerScreenFlash(0xf97316, 0.55);
      this.cameraZoom = Math.max(this.cameraZoom, 1.04);
      const count = Math.min(3, Math.max(2, targets.length));
      for (let i = 0; i < count; i++) {
        const t = targets[i % targets.length];
        const tx = t.x + (i - 1) * 38;
        const ty = VISUAL_GROUND_Y;
        const startX = tx - 220 - i * 45;
        const startY = -60 - i * 65;
        const dx = tx - startX;
        const dy = ty - startY;
        const dist = Math.hypot(dx, dy);
        const speed = 1120;

        const sprite = new Sprite(this.vfxTex.meteorRock);
        sprite.anchor.set(0.5);
        sprite.scale.set(0.75);
        sprite.position.set(startX, startY);
        this.vfxLayer.addChild(sprite);

        const glowSprite = new Sprite(this.vfxTex.softGlow);
        glowSprite.anchor.set(0.5);
        glowSprite.tint = 0xf97316;
        glowSprite.scale.set(2.1);
        glowSprite.position.set(startX, startY);
        this.bloomLayer.addChild(glowSprite);

        this.activeMeteors.push({
          sprite,
          glowSprite,
          x: startX,
          y: startY,
          targetX: tx,
          targetY: ty,
          vx: (dx / dist) * speed,
          vy: (dy / dist) * speed,
          trailTimer: 0,
        });
      }
    } else if (skillId === 'lightning') {
      soundFX.playLightning();
      this.triggerScreenFlash(0x38bdf8, 0.72);
      this.triggerShake(0.22, 8);
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
      this.cameraZoom = Math.max(this.cameraZoom, 1.035);
      this.spawnChainLightning(targets);
    } else if (skillId === 'frost') {
      soundFX.playFrost();
      this.triggerScreenFlash(0x67e8f9, 0.6);
      this.triggerShake(0.24, 6.5);
      this.cameraZoom = Math.max(this.cameraZoom, 1.03);
      this.spawnFrostNova(targets);
    } else if (skillId === 'barrage') {
      soundFX.playShoot(true);
      this.heroAttackAnim = 1.25;
      this.spawnStarBurst(HERO_X + 42, VISUAL_GROUND_Y - 38, 0x4ade80, 10);
    } else if (skillId === 'rage') {
      soundFX.playUpgrade();
      this.triggerScreenFlash(0xf43f5e, 0.55);
      this.cameraZoom = Math.max(this.cameraZoom, 1.045);
      this.spawnShockwave(HERO_X, VISUAL_GROUND_Y - 24, 0xf43f5e, 95);
      this.spawnStarBurst(HERO_X, VISUAL_GROUND_Y - 34, 0xfacc15, 12);
    } else if (skillId === 'poison') {
      soundFX.playFrost();
      this.triggerScreenFlash(0xa3e635, 0.45);
      this.spawnPoisonSwamp(targets);
    } else {
      const element = SKILL_ELEMENT_BY_ID.get(skillId) ?? 'arcane';
      this.triggerElementSkillVfx(element, targets);
    }
  }

  private triggerElementSkillVfx(element: string, targets: Array<{ id: number; x: number; y: number }>): void {
    switch (element) {
      case 'fire':
        soundFX.playMeteor();
        this.triggerScreenFlash(0xf97316, 0.42);
        for (const t of targets) {
          this.spawnShockwave(t.x, t.y + 10, 0xf97316, 78);
          this.spawnStarBurst(t.x, t.y, 0xfb923c, 7);
        }
        break;
      case 'ice':
        soundFX.playFrost();
        this.triggerScreenFlash(0x67e8f9, 0.42);
        this.spawnFrostNova(targets);
        break;
      case 'thunder':
        soundFX.playLightning();
        this.triggerScreenFlash(0x38bdf8, 0.45);
        this.triggerShake(0.16, 5);
        this.spawnChainLightning(targets);
        break;
      case 'poison':
        soundFX.playFrost();
        this.triggerScreenFlash(0xa3e635, 0.35);
        this.spawnPoisonSwamp(targets);
        break;
      case 'physical':
        soundFX.playSlash();
        for (const t of targets) {
          this.spawnSlashArc(t.x, t.y - 8, 1.15, 0xfef08a);
          this.spawnStarBurst(t.x, t.y, 0xf8fafc, 5);
        }
        break;
      default:
        soundFX.playArcaneResonance();
        this.triggerScreenFlash(0xc084fc, 0.38);
        this.spawnShockwave(HERO_X, VISUAL_GROUND_Y - 30, 0xc084fc, 95);
        for (const t of targets) {
          this.spawnShockwave(t.x, t.y + 8, 0xc084fc, 68);
          this.spawnStarBurst(t.x, t.y, 0xe879f9, 7);
        }
    }
  }

  private triggerSlimeUltVfx(slimeId: string, color: number, targets: Array<{ id: number; x: number; y: number }>): void {
    if (targets.length === 0) {
      soundFX.playHealChime();
      return;
    }
    if (slimeId === 'thunder' || slimeId === 'mech') {
      soundFX.playLightning();
      this.spawnChainLightning(targets);
      return;
    }
    if (slimeId === 'frost' || slimeId === 'mermaid' || slimeId === 'traveler') {
      soundFX.playFrost();
      this.spawnFrostNova(targets);
      return;
    }
    if (slimeId === 'priest' || slimeId === 'pudding' || slimeId === 'aurora' || slimeId === 'emerald') {
      soundFX.playHealChime();
      this.spawnStarBurst(HERO_X, VISUAL_GROUND_Y - 36, color, 10);
      for (const t of targets) {
        this.spawnShockwave(t.x, t.y + 10, color, 68);
        this.spawnStarBurst(t.x, t.y + 4, 0xfef08a, 6);
      }
      return;
    }
    if (slimeId === 'sprout' || slimeId === 'sakura' || slimeId === 'valkyrie') {
      soundFX.playSlash();
      for (const t of targets) {
        this.spawnSlashArc(t.x, t.y - 10, 1.25, color);
        this.spawnStarBurst(t.x, t.y, color, 7);
      }
      return;
    }
    if (slimeId === 'venom' || slimeId === 'bat' || slimeId === 'shadow') {
      soundFX.playFrost();
      for (const t of targets) {
        this.spawnSmokeRing(t.x, VISUAL_GROUND_Y - 12, 6, color);
        this.spawnStarBurst(t.x, t.y + 4, color, 8);
      }
      return;
    }
    // 烈焰 / 岩铠 / 星界组（flame / dragonkin / archmage / captain / stone / miner / alchemist / echo / genesis）
    soundFX.playMeteor();
    this.triggerShake(0.2, 6);
    for (const t of targets) {
      this.spawnShockwave(t.x, t.y + 12, color, 78);
      this.spawnStarBurst(t.x, t.y + 6, color, 9);
    }
  }

  private spawnPoisonSwamp(targets: Array<{ x: number; y: number }>): void {
    const centerX = targets.reduce((s, t) => s + t.x, 0) / targets.length;
    const swamp = new Graphics();
    swamp.blendMode = 'add';
    swamp
      .ellipse(centerX, VISUAL_GROUND_Y, 185, 42)
      .fill({ color: 0x84cc16, alpha: 0.34 })
      .stroke({ width: 4, color: 0xd9f99d, alpha: 0.9 });
    this.decalLayer.addChild(swamp);
    this.timedGraphics.push({ gfx: swamp, life: 0, maxLife: 1.35, fadeOnly: true });

    for (const t of targets) {
      this.spawnSmokeRing(t.x, VISUAL_GROUND_Y - 12, 6, 0xa3e635);
      this.spawnStarBurst(t.x, VISUAL_GROUND_Y - 24, 0xd9f99d, 5);
    }
  }

  private spawnChainLightning(targets: Array<{ x: number; y: number }>): void {
    const coreGfx = new Graphics();
    coreGfx.blendMode = 'add';
    const bloomGfx = new Graphics();
    bloomGfx.blendMode = 'add';

    let prevX = targets[0].x;
    let prevY = 0;

    for (let i = 0; i < targets.length; i++) {
      const tx = targets[i].x;
      const ty = targets[i].y - 10;
      const pts = buildJaggedPoints(prevX, prevY, tx, ty, 8);

      strokePolyline(bloomGfx, pts, 14, 0x38bdf8, 0.9);
      strokePolyline(coreGfx, pts, 7, 0x7dd3fc, 0.75);
      strokePolyline(coreGfx, pts, 3, 0xffffff, 1);

      this.spawnStarBurst(tx, ty, 0x7dd3fc, 6);
      this.spawnShockwave(tx, ty, 0x38bdf8, 48);
      prevX = tx;
      prevY = ty;
    }

    this.vfxLayer.addChild(coreGfx);
    this.bloomLayer.addChild(bloomGfx);
    this.timedGraphics.push({ gfx: coreGfx, life: 0, maxLife: 0.28 });
    this.timedGraphics.push({ gfx: bloomGfx, life: 0, maxLife: 0.32 });
  }

  private spawnFrostNova(targets: Array<{ x: number; y: number }>): void {
    const centerX = targets.reduce((s, t) => s + t.x, 0) / targets.length;
    const rune = new Graphics();
    rune.blendMode = 'add';
    rune
      .ellipse(centerX, VISUAL_GROUND_Y, 180, 44)
      .fill({ color: 0x38bdf8, alpha: 0.28 })
      .stroke({ width: 4, color: 0xe0f2fe, alpha: 0.95 });
    this.decalLayer.addChild(rune);
    this.timedGraphics.push({ gfx: rune, life: 0, maxLife: 0.95, fadeOnly: true });

    // 手绘折射冰晶尖刺弹性破土
    for (const t of targets) {
      for (let k = -1; k <= 1; k++) {
        const spike = new Sprite(this.vfxTex.iceSpike);
        spike.anchor.set(0.5, 0.94);
        spike.position.set(t.x + k * 24, VISUAL_GROUND_Y + 8);
        spike.rotation = k * 0.22;
        const targetScale = k === 0 ? 0.78 : 0.52;
        spike.scale.set(targetScale, 0.05);
        this.vfxLayer.addChild(spike);
        this.iceSpikes.push({
          sprite: spike,
          life: 0,
          maxLife: 0.65,
          targetScaleY: targetScale,
          baseScaleX: targetScale,
        });
      }
      this.spawnStarBurst(t.x, VISUAL_GROUND_Y - 26, 0xbae6fd, 6);
    }
  }

  private spawnScorchDecal(x: number, y: number): void {
    const decal = new Graphics();
    decal.ellipse(x, y, 64, 18).fill({ color: 0x1c0f0a, alpha: 0.68 });
    decal.ellipse(x, y, 40, 11).fill({ color: 0xf97316, alpha: 0.48 });
    this.decalLayer.addChild(decal);
    this.timedGraphics.push({ gfx: decal, life: 0, maxLife: 1.8, fadeOnly: true });
  }

  private spawnSlashArc(x: number, y: number, scale: number, color: number): void {
    const sprite = new Sprite(this.vfxTex.slashArc);
    sprite.anchor.set(0.5);
    sprite.blendMode = 'add';
    sprite.tint = color;
    sprite.position.set(x, y);
    sprite.scale.set(scale);
    sprite.rotation = -0.6;
    this.vfxLayer.addChild(sprite);
    this.slashArcs.push({
      sprite,
      life: 0,
      maxLife: 0.2,
      startRot: -0.75,
      endRot: 0.55,
      baseScale: scale,
    });
  }

  private spawnDyingCorpse(id: number, x: number, y: number, isBoss: boolean): void {
    const view = this.monsterViews.get(id);
    const tex = isBoss ? this.bossTex : this.goblinTex;
    const sprite = new Sprite(tex);
    sprite.anchor.set(0.5, 0.5);
    const baseScale = view ? view.baseScale : (isBoss ? 178 : 106) / Math.max(1, tex.height);
    sprite.scale.set(baseScale);
    sprite.position.set(x, y - (isBoss ? 72 : 44));
    sprite.tint = 0xffdddd;
    this.actorLayer.addChild(sprite);

    this.dyingCorpses.push({
      sprite,
      vx: isBoss ? 220 : 285 + Math.random() * 90,
      vy: isBoss ? -340 : -290 - Math.random() * 80,
      vRot: 8 + Math.random() * 5,
      life: 0,
      maxLife: 0.64,
    });
  }


  private spawnDamageText(x: number, y: number, label: string, isCrit: boolean): void {
    const text = this.pools.acquireDamageText(label, isCrit);
    text.position.set(x + (Math.random() - 0.5) * 32, y);
    this.overlayLayer.addChild(text);

    this.floatingTexts.push({
      text,
      vx: (Math.random() - 0.5) * 48,
      vy: isCrit ? -128 : -88,
      life: 0,
      maxLife: isCrit ? 0.84 : 0.64,
      isCrit,
    });
  }

  private spawnStarBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const useStar = i % 2 === 0;
      const sprite = this.pools.acquireParticleSprite(useStar ? this.vfxTex.starburst : this.vfxTex.softGlow);
      sprite.blendMode = 'add';
      sprite.tint = color;
      const baseScale = useStar ? 0.25 + Math.random() * 0.32 : 0.22 + Math.random() * 0.34;
      sprite.scale.set(baseScale);
      sprite.position.set(x, y);
      (useStar ? this.vfxLayer : this.bloomLayer).addChild(sprite);

      const angle = Math.random() * Math.PI * 2;
      const speed = 95 + Math.random() * 215;
      this.particles.push({
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 70,
        vRot: (Math.random() - 0.5) * 10,
        gravity: 340,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.24,
        baseScale,
      });
    }
  }

  private spawnSmokeRing(x: number, y: number, count: number, tint = 0xe7d3b1): void {
    for (let i = 0; i < count; i++) {
      const sprite = this.pools.acquireParticleSprite(this.vfxTex.smokePuff);
      sprite.tint = tint;
      const baseScale = 0.32 + Math.random() * 0.35;
      sprite.scale.set(baseScale);
      sprite.position.set(x + (Math.random() - 0.5) * 34, y);
      this.vfxLayer.addChild(sprite);

      const side = i % 2 === 0 ? 1 : -1;
      this.particles.push({
        sprite,
        vx: side * (55 + Math.random() * 145),
        vy: -35 - Math.random() * 65,
        vRot: (Math.random() - 0.5) * 4,
        gravity: 40,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.25,
        baseScale,
        growTo: baseScale * 1.9,
      });
    }
  }

  private spawnDustPuff(x: number, y: number): void {
    const sprite = this.pools.acquireParticleSprite(this.vfxTex.smokePuff);
    sprite.tint = 0xe7d3b1;
    sprite.alpha = 0.55;
    sprite.scale.set(0.24);
    sprite.position.set(x, y);
    this.vfxLayer.addChild(sprite);
    this.particles.push({
      sprite,
      vx: 25 + Math.random() * 32,
      vy: -18 - Math.random() * 24,
      vRot: 2,
      gravity: 0,
      life: 0,
      maxLife: 0.34,
      baseScale: 0.24,
      growTo: 0.45,
    });
  }

  private spawnShockwave(x: number, y: number, color: number, maxRadius: number): void {
    const gfx = new Graphics();
    gfx.position.set(x, y);
    gfx.blendMode = 'add';
    this.bloomLayer.addChild(gfx);
    this.shockwaves.push({
      gfx,
      life: 0,
      maxLife: 0.26,
      maxRadius,
      color,
    });
  }

  private spawnCoinDrops(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const gfx = this.pools.acquireCoinGfx();
      gfx.position.set(x, y);
      this.vfxLayer.addChild(gfx);

      this.coinDrops.push({
        gfx,
        vx: (Math.random() - 0.5) * 155,
        vy: -175 - Math.random() * 95,
        life: 0,
        phase: 'BOUNCE',
      });
    }
  }

  private renderFrame(dt: number): void {
    this.elapsed += dt * this.engine.speedMultiplier;
    this.syncTheme(getStageMeta(this.engine.stageIndex).theme);

    // 1. 多层 2.5D 视差滚动
    if (this.bgTiling) {
      this.bgTiling.tilePosition.x = -(this.engine.scrollDistance * 0.85);
    }
    if (this.fgTiling) {
      this.fgTiling.tilePosition.x = -(this.engine.scrollDistance * 1.45);
    }

    for (let i = 0; i < this.sunRays.length; i++) {
      this.sunRays[i].alpha = 0.75 + Math.sin(this.elapsed * 1.4 + i * 1.8) * 0.25;
    }

    for (const mote of this.ambientMotes) {
      mote.sprite.x -= mote.speedX * dt;
      if (mote.sprite.x < -16) mote.sprite.x = STAGE_WIDTH + 16;
      mote.sprite.y = mote.baseY + Math.sin(this.elapsed * 2.2 + mote.bobPhase) * 12;
      mote.sprite.alpha = mote.baseAlpha * (0.65 + Math.sin(this.elapsed * 3.1 + mote.bobPhase) * 0.35);
    }

    // 2. 主角史莱姆 Q 弹果冻动画与动态阴影
    const isMarching = this.engine.phase === 'MARCHING';
    const breath = Math.sin(this.elapsed * (isMarching ? 15 : 6.2));
    let squashX = 1 + breath * (isMarching ? 0.14 : 0.06);
    let squashY = 1 - breath * (isMarching ? 0.14 : 0.06);
    const jumpY = isMarching ? Math.abs(Math.sin(this.elapsed * 15)) * -22 : 0;

    if (this.heroAttackAnim > 0) {
      this.heroAttackAnim = Math.max(0, this.heroAttackAnim - dt * 6.5);
      squashX += this.heroAttackAnim * 0.24;
      squashY -= this.heroAttackAnim * 0.16;
    }

    if (this.heroSprite) {
      const active = this.engine.meta.getActiveSlimeDef();
      const texture = this.heroTextures.get(active.id) ?? this.slimeTex;
      if (texture !== this.heroSprite.texture) {
        this.heroSprite.texture = texture;
        this.heroBaseScale = 42 / texture.height;
      }
      this.heroSprite.tint = texture === this.slimeTex ? active.tintHex : 0xffffff;
      this.heroSprite.scale.set(this.heroBaseScale * squashX, this.heroBaseScale * squashY);
      this.heroSprite.y = jumpY;
      if (this.heroShadow) {
        const shadowFactor = 1 + jumpY * 0.012;
        this.heroShadow.scale.set(0.42 * shadowFactor, 0.36 * shadowFactor);
        this.heroShadow.alpha = Math.max(0.45, shadowFactor);
      }

      if (this.heroHurtAnim > 0) {
        this.heroHurtAnim = Math.max(0, this.heroHurtAnim - dt);
        this.heroHurtFilter.reset();
        this.heroHurtFilter.tint(0xff9999, false);
        this.heroSprite.filters = [this.heroHurtFilter];
      } else if (this.heroSprite.filters) {
        this.heroSprite.filters = null;
      }
    }

    const hpRatio = Math.max(
      0,
      Math.min(1, this.engine.heroHp.div(this.engine.stats.maxHp.max(1)).toNumber())
    );
    this.heroHpFill.clear();
    if (hpRatio > 0) {
      this.heroHpFill.roundRect(-22, -50, 44 * hpRatio, 3, 2).fill({
        color: hpRatio > 0.35 ? 0x4ade80 : 0xef4444,
      });
    }

    this.heroRageAura.visible = this.engine.rageTimer > 0;
    if (this.heroRageAura.visible) {
      const rp = 1 + Math.sin(this.elapsed * 12) * 0.1;
      this.heroRageAura.scale.set(rp, rp);
    }

    // 3. 动态同步最多 5 只上阵萌宠同伴
    const activeCompIds = new Set<CompanionId>();
    for (let i = 0; i < this.engine.companions.length; i++) {
      const compData = this.engine.companions[i];
      activeCompIds.add(compData.id);
      let view = this.companionViews.get(compData.id);
      if (!view) {
        view = this.createCompanionView(compData.id, compData.bodyColor);
        this.companionViews.set(compData.id, view);
      }
      const hover = Math.sin(this.elapsed * 4.5 + i * 1.9) * 8;
      if (view.recoil > 0) view.recoil = Math.max(0, view.recoil - dt * 5.5);
      view.root.position.set(
        HERO_X + compData.offsetX + view.recoil * 12,
        VISUAL_GROUND_Y + compData.offsetY + hover
      );
      const s = view.baseScale * (1 + view.recoil * 0.16);
      view.root.scale.set(s, s);
      view.root.rotation = Math.sin(this.elapsed * 3.2 + i) * 0.06;
    }
    for (const [id, view] of this.companionViews.entries()) {
      if (!activeCompIds.has(id)) {
        this.actorLayer.removeChild(view.root);
        view.root.destroy({ children: true });
        this.companionViews.delete(id);
      }
    }

    // 4. 怪物与 Boss（含高空砸地登场）
    this.syncMonsters(dt);

    // 5. 魔法弹道 + Bloom 泛光通道同步绘制（支持 8 套武器弹道模板）
    this.projectileGfx.clear();
    this.projectileBloomGfx.clear();
    for (const p of this.engine.projectiles) {
      const py = p.y + (p.source === 'hero' ? 66 : 76);
      drawProjectile(this.projectileGfx, this.projectileBloomGfx, p, py, this.elapsed);
    }

    // 6. 更新所有动态特效
    this.updateMeteors(dt);
    this.updateIceSpikes(dt);
    this.updateSlashArcs(dt);
    this.updateDyingCorpses(dt);
    this.updateTimedGraphics(dt);
    this.updateFloatingTexts(dt);
    this.updateParticles(dt);
    this.updateShockwaves(dt);
    this.updateCoinDrops(dt);

    // 7. 镜头、闪光、警戒带与横幅
    this.updateCameraAndOverlays(dt);
  }

  private updateCameraAndOverlays(dt: number): void {
    // 动态镜头平滑回弹至 1.0
    this.cameraZoom += (1 - this.cameraZoom) * Math.min(1, dt * 8);
    this.cameraPivot.scale.set(this.cameraZoom);

    if (this.screenFlashAlpha > 0) {
      this.screenFlashAlpha = Math.max(0, this.screenFlashAlpha - dt * 3.8);
      this.screenFlashGfx.alpha = this.screenFlashAlpha;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const decay = this.shakeTimer > 0 ? this.shakeIntensity : 0;
      this.cameraPivot.position.set(
        STAGE_WIDTH / 2 + (Math.random() - 0.5) * decay * 2,
        STAGE_HEIGHT / 2 + (Math.random() - 0.5) * decay * 2
      );
    } else {
      this.cameraPivot.position.set(STAGE_WIDTH / 2, STAGE_HEIGHT / 2);
      this.shakeIntensity = 0;
    }

    if (this.bossWarningTimer > 0) {
      this.bossWarningTimer -= dt;
      this.bossDim.alpha = Math.min(1, this.bossWarningTimer * 2.5);
      if (this.bossWarningTimer <= 0) {
        this.bossDim.visible = false;
      }
    }

  }

  private getMonsterTextureByEntity(m: MonsterEntity): Texture {
    if (m.isBoss) return this.bossTex;
    if (m.species === 'magma') return this.magmaTex;
    if (m.species === 'shadow') return this.shadowTex;
    if (m.species === 'frost') return this.frostTex;
    return this.goblinTex;
  }

  private createMonsterView(m: MonsterEntity): MonsterView {
    const root = new Container();

    const shadow = new Sprite(this.vfxTex.softShadow);
    shadow.anchor.set(0.5, 0.5);
    shadow.position.set(0, 4);
    const sMult = m.isBoss ? 1 : m.scaleFactor;
    shadow.scale.set((m.isBoss ? 1.28 : 0.72) * sMult, (m.isBoss ? 0.92 : 0.54) * sMult);

    let aura: Graphics | null = null;
    if (m.isBoss || m.variant === 'elite' || m.variant === 'golden') {
      aura = new Graphics();
      const ringColor = m.variant === 'golden' ? 0xfacc15 : m.variant === 'elite' ? 0xc084fc : 0xef4444;
      const rx = m.isBoss ? 78 : 44 * sMult;
      const ry = m.isBoss ? 22 : 13 * sMult;
      aura.ellipse(0, 4, rx, ry).stroke({ width: 3.5, color: ringColor, alpha: 0.9 });
      aura.ellipse(0, 4, rx * 0.8, ry * 0.78).stroke({ width: 2, color: 0xfef08a, alpha: 0.7 });
      aura.blendMode = 'add';
    }

    const tex = this.getMonsterTextureByEntity(m);
    const sprite = new Sprite(tex);
    sprite.anchor.set(0.5, 0.94);
    const targetH = (m.isBoss ? 178 : 98) * sMult;
    const baseScale = targetH / Math.max(1, tex.height);
    sprite.scale.set(baseScale);
    if (m.variant === 'golden') {
      sprite.tint = 0xffe066;
    } else if (m.variant === 'elite') {
      sprite.tint = 0xf5d0fe;
    }

    const flashFilter = new ColorMatrixFilter();
    flashFilter.brightness(2.8, false);

    const frostFilter = new ColorMatrixFilter();
    frostFilter.tint(0x7dd3fc, false);

    const barW = m.isBoss ? 114 : 60;
    const barY = m.isBoss ? -192 : -Math.round(targetH + 12);
    const hpBg = new Graphics();
    hpBg
      .roundRect(-barW / 2, barY, barW, 8, 4)
      .fill({ color: 0x0f172a, alpha: 0.74 })
      .stroke({ width: 1.5, color: 0x1e293b });
    const hpFill = new Graphics();

    root.addChild(shadow);
    if (aura) root.addChild(aura);
    root.addChild(sprite, hpBg, hpFill);
    this.actorLayer.addChild(root);

    return {
      root,
      shadow,
      aura,
      sprite,
      hpBg,
      hpFill,
      flashFilter,
      frostFilter,
      baseScale,
      dustCooldown: 0.15,
      dropHeight: m.isBoss ? 340 : 0,
      dropVel: 0,
      hasLanded: !m.isBoss,
    };
  }

  private syncMonsters(dt: number): void {
    const activeIds = new Set<number>();

    for (const m of this.engine.monsters) {
      if (!m.alive) continue;
      activeIds.add(m.id);

      let view = this.monsterViews.get(m.id);
      if (!view) {
        view = this.createMonsterView(m);
        this.monsterViews.set(m.id, view);
      }

      // Boss 高空重重砸地登场演出
      if (!view.hasLanded) {
        view.dropVel += 2600 * dt;
        view.dropHeight = Math.max(0, view.dropHeight - view.dropVel * dt);
        if (view.dropHeight <= 0) {
          view.hasLanded = true;
          soundFX.playMeteor();
          this.triggerShake(0.36, 14);
          this.cameraZoom = 1.06;
          this.spawnSmokeRing(m.x, m.y + 34, 14, 0xfde68a);
          this.spawnShockwave(m.x, m.y + 32, 0xf43f5e, 115);
        }
      }

      if (m.hitFlashTimer > 0) {
        view.sprite.filters = [view.flashFilter];
      } else if (m.slowTimer > 0) {
        view.sprite.filters = [view.frostFilter];
      } else if (view.sprite.filters) {
        view.sprite.filters = null;
      }

      if (view.aura) {
        const pulse = 1 + Math.sin(this.elapsed * 5) * 0.07;
        view.aura.scale.set(pulse, pulse);
        view.aura.alpha = view.hasLanded ? 1 : 0.25;
      }

      const walkCycle = this.elapsed * (m.isBoss ? 9 : 13) + m.id * 1.7;
      const walkHop = m.isMoving && view.hasLanded ? Math.abs(Math.sin(walkCycle)) * (m.isBoss ? -10 : -13) : 0;
      const walkTilt = m.isMoving && view.hasLanded ? Math.sin(walkCycle) * 0.08 : 0;
      const attackLunge = m.attackAnimTimer > 0 ? Math.sin((m.attackAnimTimer / 0.28) * Math.PI) * -22 : 0;
      const attackTilt = m.attackAnimTimer > 0 ? -0.18 : 0;

      if (m.isMoving && view.hasLanded) {
        view.dustCooldown -= dt;
        if (view.dustCooldown <= 0) {
          view.dustCooldown = 0.26;
          this.spawnDustPuff(m.x + 12, m.y + 34);
        }
      }

      const wobble = Math.sin(this.elapsed * 7.5 + m.id) * 0.04;
      view.sprite.scale.set(view.baseScale * (1 + wobble), view.baseScale * (1 - wobble));
      view.sprite.y = walkHop - view.dropHeight;
      view.sprite.rotation = (m.hitFlashTimer > 0 ? 0.1 : 0) + walkTilt + attackTilt;

      // 随离地高度动态缩放阴影
      const heightNorm = Math.max(0.25, 1 - (view.dropHeight - walkHop) / 420);
      view.shadow.scale.set((m.isBoss ? 1.28 : 0.72) * heightNorm, (m.isBoss ? 0.92 : 0.54) * heightNorm);
      view.shadow.alpha = heightNorm;

      view.root.position.set(m.x + m.knockbackOffset + attackLunge, m.y + 76);

      const ratio = Math.max(0, Math.min(1, m.hp.div(m.maxHp.max(1)).toNumber()));
      const barW = m.isBoss ? 110 : 56;
      const targetH = (m.isBoss ? 178 : 98) * (m.isBoss ? 1 : m.scaleFactor);
      const barY = m.isBoss ? -190 : -Math.round(targetH + 10);
      view.hpFill.clear();
      if (ratio > 0) {
        view.hpFill.roundRect(-barW / 2, barY, barW * ratio, 4, 2).fill({
          color: m.variant === 'golden' ? 0xfacc15 : m.variant === 'elite' ? 0xc084fc : m.isBoss ? 0xf43f5e : 0xf97316,
        });
      }
    }

    for (const [id, view] of this.monsterViews.entries()) {
      if (!activeIds.has(id)) {
        this.actorLayer.removeChild(view.root);
        view.root.destroy({ children: true });
        this.monsterViews.delete(id);
      }
    }
  }

  private updateMeteors(dt: number): void {
    const alive: MeteorVfx[] = [];
    for (const m of this.activeMeteors) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.sprite.position.set(m.x, m.y);
      m.sprite.rotation += dt * 7;
      m.glowSprite.position.set(m.x, m.y);

      m.trailTimer -= dt;
      if (m.trailTimer <= 0) {
        m.trailTimer = 0.025;
        const smoke = this.pools.acquireParticleSprite(this.vfxTex.smokePuff);
        smoke.tint = 0xfb923c;
        smoke.scale.set(0.45);
        smoke.position.set(m.x - 10, m.y - 10);
        this.vfxLayer.addChild(smoke);
        this.particles.push({
          sprite: smoke,
          vx: -30 + (Math.random() - 0.5) * 40,
          vy: -30,
          vRot: 3,
          gravity: 0,
          life: 0,
          maxLife: 0.28,
          baseScale: 0.45,
          growTo: 0.9,
        });
      }

      if (m.y >= m.targetY) {
        this.vfxLayer.removeChild(m.sprite);
        m.sprite.destroy();
        this.bloomLayer.removeChild(m.glowSprite);
        m.glowSprite.destroy();

        this.spawnScorchDecal(m.targetX, m.targetY);
        this.spawnShockwave(m.targetX, m.targetY - 8, 0xf97316, 98);
        this.spawnStarBurst(m.targetX, m.targetY - 12, 0xfacc15, 10);
        this.spawnSmokeRing(m.targetX, m.targetY, 10, 0xfb923c);
        this.triggerShake(0.28, 11);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.036);
        this.cameraZoom = Math.max(this.cameraZoom, 1.05);
        continue;
      }

      alive.push(m);
    }
    this.activeMeteors = alive;
  }

  private updateIceSpikes(dt: number): void {
    const alive: IceSpikeVfx[] = [];
    for (const item of this.iceSpikes) {
      item.life += dt;
      if (item.life >= item.maxLife) {
        this.vfxLayer.removeChild(item.sprite);
        item.sprite.destroy();
        continue;
      }
      const p = item.life / item.maxLife;
      const grow = p < 0.18 ? Math.sin((p / 0.18) * (Math.PI / 2)) * 1.15 : p < 0.3 ? 1.15 - ((p - 0.18) / 0.12) * 0.15 : 1;
      item.sprite.scale.set(item.baseScaleX, item.targetScaleY * grow);
      item.sprite.alpha = p > 0.65 ? Math.max(0, (1 - p) / 0.35) : 1;
      alive.push(item);
    }
    this.iceSpikes = alive;
  }

  private updateSlashArcs(dt: number): void {
    const alive: SlashArcVfx[] = [];
    for (const item of this.slashArcs) {
      item.life += dt;
      if (item.life >= item.maxLife) {
        this.vfxLayer.removeChild(item.sprite);
        item.sprite.destroy();
        continue;
      }
      const p = item.life / item.maxLife;
      item.sprite.rotation = item.startRot + (item.endRot - item.startRot) * p;
      item.sprite.scale.set(item.baseScale * (0.85 + p * 0.35));
      item.sprite.alpha = Math.max(0, 1 - p * p);
      alive.push(item);
    }
    this.slashArcs = alive;
  }

  private updateDyingCorpses(dt: number): void {
    const alive: DyingCorpse[] = [];
    for (const c of this.dyingCorpses) {
      c.life += dt;
      if (c.life >= c.maxLife) {
        this.actorLayer.removeChild(c.sprite);
        c.sprite.destroy();
        continue;
      }
      c.sprite.x += c.vx * dt;
      c.sprite.y += c.vy * dt;
      c.vy += 980 * dt;
      c.sprite.rotation += c.vRot * dt;
      if (c.sprite.y > VISUAL_GROUND_Y - 10) {
        c.sprite.y = VISUAL_GROUND_Y - 10;
        c.vy = -Math.abs(c.vy) * 0.42;
      }
      c.sprite.alpha = Math.max(0, 1 - Math.pow(c.life / c.maxLife, 1.8));
      alive.push(c);
    }
    this.dyingCorpses = alive;
  }

  private updateTimedGraphics(dt: number): void {
    const alive: TimedGraphic[] = [];
    for (const item of this.timedGraphics) {
      item.life += dt;
      if (item.life >= item.maxLife) {
        item.gfx.parent?.removeChild(item.gfx);
        item.gfx.destroy();
        continue;
      }
      const p = item.life / item.maxLife;
      item.gfx.alpha = item.fadeOnly ? Math.max(0, 1 - p) : Math.max(0, 1 - p * p);
      alive.push(item);
    }
    this.timedGraphics = alive;
  }

  private updateFloatingTexts(dt: number): void {
    const alive: FloatingTextItem[] = [];
    for (const item of this.floatingTexts) {
      item.life += dt;
      if (item.life >= item.maxLife) {
        this.pools.releaseDamageText(item.text);
        continue;
      }
      const p = item.life / item.maxLife;
      item.text.x += item.vx * dt;
      item.text.y += item.vy * dt;
      item.vy += 140 * dt;
      if (item.isCrit) {
        const s = 1 + Math.max(0, 1 - p * 4) * 0.7;
        item.text.scale.set(s);
      }
      item.text.alpha = p > 0.65 ? (1 - p) / 0.35 : 1;
      alive.push(item);
    }
    this.floatingTexts = alive;
  }

  private updateParticles(dt: number): void {
    const alive: SpriteParticle[] = [];
    for (const p of this.particles) {
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.pools.releaseParticleSprite(p.sprite);
        continue;
      }
      const t = p.life / p.maxLife;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.sprite.rotation += p.vRot * dt;
      const scale = p.growTo ? p.baseScale + (p.growTo - p.baseScale) * t : p.baseScale * (1 - t);
      p.sprite.scale.set(scale);
      p.sprite.alpha = Math.max(0, 1 - t);
      alive.push(p);
    }
    this.particles = alive;
  }

  private updateShockwaves(dt: number): void {
    const alive: ShockwaveRing[] = [];
    for (const ring of this.shockwaves) {
      ring.life += dt;
      if (ring.life >= ring.maxLife) {
        ring.gfx.parent?.removeChild(ring.gfx);
        ring.gfx.destroy();
        continue;
      }
      const p = ring.life / ring.maxLife;
      const radius = 8 + ring.maxRadius * (1 - Math.pow(1 - p, 2));
      ring.gfx.clear();
      ring.gfx.circle(0, 0, radius).stroke({
        width: Math.max(2, (1 - p) * 8),
        color: ring.color,
        alpha: (1 - p) * 0.9,
      });
      alive.push(ring);
    }
    this.shockwaves = alive;
  }

  private updateCoinDrops(dt: number): void {
    const alive: CoinDropParticle[] = [];
    const targetX = 110;
    const targetY = 22;

    for (const c of this.coinDrops) {
      c.life += dt;
      if (c.phase === 'BOUNCE') {
        c.gfx.x += c.vx * dt;
        c.gfx.y += c.vy * dt;
        c.vy += 560 * dt;
        if (c.gfx.y >= VISUAL_GROUND_Y + 4) {
          c.gfx.y = VISUAL_GROUND_Y + 4;
          c.vy = -Math.abs(c.vy) * 0.36;
        }
        if (c.life >= 0.42) {
          c.phase = 'FLY';
        }
      } else {
        const dx = targetX - c.gfx.x;
        const dy = targetY - c.gfx.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 24 || c.life > 1.3) {
          this.pools.releaseCoinGfx(c.gfx);
          continue;
        }
        c.gfx.x += (dx / dist) * 780 * dt;
        c.gfx.y += (dy / dist) * 780 * dt;
      }
      alive.push(c);
    }
    this.coinDrops = alive;
  }
}
