/**
 * Career Quest: a small canvas platformer. Plain TypeScript (no Angular), so it only ever runs in
 * the browser; PlayComponent owns the overlays, the HUD and the input wiring.
 */
import type { GameSave } from './game-save';
import { GROUND, Level, VIEW_H, Zone } from './level';

const GRAVITY = 1900;
const JUMP_SPEED = 640;
const JUMP_CUT = 230;
const RUN_SPEED = 210;
const ACCEL = 1900;
const AIR_ACCEL = 1200;
const FRICTION = 2400;
const COYOTE_TIME = 0.1;
const JUMP_BUFFER = 0.12;
const STEP = 1 / 120;
const PLAYER_W = 18;
const PLAYER_H = 24;
const BUG_W = 18;
const BUG_H = 12;
const BUG_SPEED = 42;
const KIOSK_REACH = 28;
const BUG_COLOR = '#e5735a';

export interface Palette {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  muted: string;
  subtle: string;
  accent: string;
  fill: string;
  ink: string;
  success: string;
}

export interface GameEvents {
  /** The player reached a new chapter (index into level.zones). */
  zone(index: number, firstVisit: boolean): void;
  collect(label: string): void;
  /** fixed: stomped a bug; otherwise the player bumped into one. */
  bug(fixed: boolean): void;
  /** The project screen the player is standing at, if any. */
  near(projectId: string | null): void;
  finish(): void;
}

export interface GameInput {
  left: boolean;
  right: boolean;
  jump: boolean;
}

interface Token {
  x: number;
  y: number;
  label: string;
  w: number;
  taken: boolean;
  phase: number;
}

interface Bug {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  dir: 1 | -1;
  fixedAt: number | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface Building {
  x: number;
  w: number;
  h: number;
}

export function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    bg: v('--bg'),
    surface: v('--surface'),
    surface2: v('--surface-2'),
    border: v('--border'),
    text: v('--text'),
    muted: v('--text-muted'),
    subtle: v('--text-subtle'),
    accent: v('--accent'),
    fill: v('--fill'),
    ink: v('--fill-ink'),
    success: v('--success'),
  };
}

const FONT_UI = '"Inter", system-ui, sans-serif';
const FONT_DISPLAY = '"Space Grotesk", "Inter", sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

export class CareerGame {
  readonly input: GameInput = { left: false, right: false, jump: false };

  private ctx: CanvasRenderingContext2D;
  private palette: Palette;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private scale = 1;
  private viewW = 480;

  private player = { x: 40, y: GROUND - PLAYER_H, vx: 0, vy: 0, face: 1, onGround: true, coyote: 0, buffer: 0, hurt: 0, squash: 0, walk: 0 };
  private camX = 0;
  private time = 0;
  private tokens: Token[] = [];
  private bugs: Bug[] = [];
  private particles: Particle[] = [];
  private buildings: Building[] = [];
  private zoneIndex = -1;
  private seenZones = new Set<number>();
  private nearKiosk: string | null = null;
  private seenKiosks = new Set<string>();
  private finished = false;

  private running = false;
  private frame = 0;
  private last = 0;
  private acc = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private readonly level: Level,
    private readonly events: GameEvents,
    palette: Palette,
    private readonly touch: boolean,
  ) {
    this.ctx = canvas.getContext('2d')!;
    this.palette = palette;
    // A deterministic skyline, so it looks the same on every visit.
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let x = -100; x < level.width * 0.6 + 1200; x += 40 + rand() * 50) {
      this.buildings.push({ x, w: 34 + rand() * 46, h: 40 + rand() * 90 });
    }
    this.reset();
  }

  reset(): void {
    const p = this.player;
    Object.assign(p, { x: 40, y: GROUND - PLAYER_H, vx: 0, vy: 0, face: 1, onGround: true, coyote: 0, buffer: 0, hurt: 0, squash: 0, walk: 0 });
    this.input.left = this.input.right = this.input.jump = false;
    this.camX = 0;
    this.tokens = this.level.tokens.map((t, i) => ({ ...t, w: 0, taken: false, phase: i * 1.3 }));
    this.bugs = this.level.bugs.map((b) => ({ x: b.minX, y: b.y, minX: b.minX, maxX: b.maxX, dir: 1, fixedAt: null }));
    this.particles = [];
    this.zoneIndex = -1;
    this.seenZones.clear();
    this.nearKiosk = null;
    this.seenKiosks.clear();
    this.finished = false;
    this.render();
  }

  get stats() {
    return {
      skills: this.tokens.filter((t) => t.taken).length,
      skillsTotal: this.tokens.length,
      bugs: this.bugs.filter((b) => b.fixedAt !== null).length,
      bugsTotal: this.bugs.length,
    };
  }

  /** The player's progress, to pick up later from the same spot. */
  snapshot(): GameSave {
    const p = this.player;
    return {
      version: 1,
      x: Math.round(p.x),
      y: Math.round(p.y),
      face: p.face,
      taken: this.tokens.map((t) => t.taken),
      fixed: this.bugs.map((b) => b.fixedAt !== null),
      zones: [...this.seenZones],
      kiosks: [...this.seenKiosks],
    };
  }

  /** Puts a saved game back. Returns false, changing nothing, if the save doesn't fit this level. */
  restore(save: GameSave): boolean {
    if (save.taken?.length !== this.tokens.length || save.fixed?.length !== this.bugs.length) return false;
    this.reset();
    const p = this.player;
    p.x = Math.max(0, Math.min(this.level.width - PLAYER_W, Number(save.x) || 0));
    p.y = Math.min(Number(save.y) || 0, GROUND - PLAYER_H);
    p.face = save.face < 0 ? -1 : 1;
    p.onGround = p.y >= GROUND - PLAYER_H;
    save.taken.forEach((taken, i) => (this.tokens[i].taken = !!taken));
    // Fixed long ago, so the "fixed" label has already faded.
    save.fixed.forEach((fixed, i) => (this.bugs[i].fixedAt = fixed ? -10 : null));
    for (const zone of save.zones ?? []) this.seenZones.add(zone);
    for (const id of save.kiosks ?? []) this.seenKiosks.add(id);
    this.updateZone();
    this.updateKiosk();
    this.followCamera(1);
    this.render();
    return true;
  }

  /** Draws on a new canvas, for when the page rebuilds its view (hot reload does in development). */
  attach(canvas: HTMLCanvasElement): void {
    if (canvas === this.canvas) return;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  /** Projects whose screens were opened get a check mark. */
  markSeen(projectId: string): void {
    this.seenKiosks.add(projectId);
    this.render();
  }

  pressJump(): void {
    this.player.buffer = JUMP_BUFFER;
  }

  setPalette(palette: Palette): void {
    this.palette = palette;
    this.render();
  }

  resize(cssWidth: number, cssHeight: number, dpr: number): void {
    this.dpr = Math.min(dpr || 1, 2);
    this.width = cssWidth;
    this.height = cssHeight;
    this.canvas.width = Math.round(cssWidth * this.dpr);
    this.canvas.height = Math.round(cssHeight * this.dpr);
    this.scale = cssHeight / VIEW_H;
    this.viewW = cssWidth / this.scale;
    this.followCamera(1);
    this.render();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.acc = 0;
    const loop = (now: number) => {
      if (!this.running) return;
      this.acc += Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      while (this.acc >= STEP) {
        this.update(STEP);
        this.acc -= STEP;
      }
      this.render();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.input.left = this.input.right = this.input.jump = false;
  }

  destroy(): void {
    this.stop();
  }

  // ---- Simulation ------------------------------------------------------------

  private update(dt: number): void {
    this.time += dt;
    const p = this.player;
    const stunned = p.hurt > 0.75;
    const dir = stunned ? 0 : (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);

    if (dir) {
      p.vx += dir * (p.onGround ? ACCEL : AIR_ACCEL) * dt;
      p.vx = Math.max(-RUN_SPEED, Math.min(RUN_SPEED, p.vx));
      p.face = dir;
    } else if (p.onGround) {
      const slow = FRICTION * dt;
      p.vx = Math.abs(p.vx) <= slow ? 0 : p.vx - Math.sign(p.vx) * slow;
    }

    p.coyote = p.onGround ? COYOTE_TIME : Math.max(0, p.coyote - dt);
    p.buffer = Math.max(0, p.buffer - dt);
    if (p.buffer > 0 && p.coyote > 0 && !stunned) {
      p.vy = -JUMP_SPEED;
      p.buffer = 0;
      p.coyote = 0;
      p.onGround = false;
      p.squash = -0.18;
    }
    // Let go early for a shorter hop.
    if (!this.input.jump && p.vy < -JUMP_CUT && p.hurt <= 0) p.vy = -JUMP_CUT;

    p.vy = Math.min(p.vy + GRAVITY * dt, 900);
    p.x = Math.max(0, Math.min(this.level.width - PLAYER_W, p.x + p.vx * dt));

    const prevBottom = p.y + PLAYER_H;
    p.y += p.vy * dt;
    const wasGrounded = p.onGround;
    p.onGround = false;
    if (p.vy >= 0) {
      const bottom = p.y + PLAYER_H;
      const surfaces = [{ x: 0, y: GROUND, w: this.level.width }, ...this.level.platforms];
      for (const s of surfaces) {
        if (p.x + PLAYER_W > s.x + 3 && p.x < s.x + s.w - 3 && prevBottom <= s.y + 0.5 && bottom >= s.y) {
          p.y = s.y - PLAYER_H;
          if (!wasGrounded && p.vy > 300) p.squash = 0.22;
          p.vy = 0;
          p.onGround = true;
          break;
        }
      }
    }

    p.hurt = Math.max(0, p.hurt - dt);
    p.squash *= Math.pow(0.0001, dt);
    p.walk = p.onGround && Math.abs(p.vx) > 20 ? p.walk + dt * Math.abs(p.vx) * 0.06 : 0;

    this.updateBugs(dt, prevBottom);
    this.updateTokens();
    this.updateParticles(dt);
    this.updateZone();
    this.updateKiosk();
    this.followCamera(Math.min(1, dt * 6));

    const cx = p.x + PLAYER_W / 2;
    // Walking or jumping through the gate both count.
    if (!this.finished && cx > this.level.finishX + 14) {
      this.finished = true;
      this.burst(this.level.finishX + 30, GROUND - 40, this.palette.accent, 26);
      this.events.finish();
    }
  }

  private updateBugs(dt: number, prevBottom: number): void {
    const p = this.player;
    for (const b of this.bugs) {
      if (b.fixedAt !== null) continue;
      b.x += b.dir * BUG_SPEED * dt;
      if (b.x < b.minX) {
        b.x = b.minX;
        b.dir = 1;
      } else if (b.x + BUG_W > b.maxX) {
        b.x = b.maxX - BUG_W;
        b.dir = -1;
      }
      const top = b.y - BUG_H;
      const overlap = p.x + PLAYER_W > b.x + 2 && p.x < b.x + BUG_W - 2 && p.y + PLAYER_H > top && p.y < b.y;
      if (!overlap) continue;
      if (p.vy > 0 && prevBottom <= top + 7) {
        b.fixedAt = this.time;
        p.vy = -420;
        p.onGround = false;
        this.burst(b.x + BUG_W / 2, top + 4, this.palette.success, 14);
        this.events.bug(true);
      } else if (p.hurt <= 0) {
        p.hurt = 1;
        const away = p.x + PLAYER_W / 2 < b.x + BUG_W / 2 ? -1 : 1;
        p.vx = away * 260;
        p.vy = -260;
        p.onGround = false;
        this.events.bug(false);
      }
    }
  }

  private updateTokens(): void {
    const p = this.player;
    for (const t of this.tokens) {
      if (t.taken || !t.w) continue;
      const y = t.y + Math.sin(this.time * 3 + t.phase) * 2.5;
      if (p.x + PLAYER_W > t.x - t.w / 2 && p.x < t.x + t.w / 2 && p.y + PLAYER_H > y - 8 && p.y < y + 8) {
        t.taken = true;
        this.burst(t.x, y, this.palette.accent, 12);
        this.events.collect(t.label);
      }
    }
  }

  private updateParticles(dt: number): void {
    for (const q of this.particles) {
      q.life -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += 500 * dt;
    }
    this.particles = this.particles.filter((q) => q.life > 0);
  }

  private updateZone(): void {
    const cx = this.player.x + PLAYER_W / 2;
    let index = 0;
    this.level.zones.forEach((z, i) => {
      if (cx >= z.x - 30) index = i;
    });
    if (index !== this.zoneIndex) {
      this.zoneIndex = index;
      const first = !this.seenZones.has(index);
      this.seenZones.add(index);
      this.events.zone(index, first);
    }
  }

  private updateKiosk(): void {
    const p = this.player;
    const cx = p.x + PLAYER_W / 2;
    const k = this.level.kiosks.find((k) => Math.abs(k.x - cx) < KIOSK_REACH && p.y + PLAYER_H > GROUND - 60);
    const id = k?.id ?? null;
    if (id !== this.nearKiosk) {
      this.nearKiosk = id;
      this.events.near(id);
    }
  }

  private followCamera(t: number): void {
    const p = this.player;
    const target = p.x + PLAYER_W / 2 - this.viewW / 2 + p.face * Math.min(60, this.viewW * 0.12);
    const max = Math.max(0, this.level.width - this.viewW);
    this.camX += (Math.max(0, Math.min(max, target)) - this.camX) * t;
  }

  private burst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const speed = 70 + (i % 3) * 40;
      this.particles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 120, life: 0.6, color });
    }
  }

  // ---- Drawing ---------------------------------------------------------------

  private render(): void {
    const { ctx, palette: c } = this;
    if (!this.width) return;
    const s = this.scale * this.dpr;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, this.width, this.height);

    // Far layer: skyline and grid, moving slower than the world.
    ctx.setTransform(s, 0, 0, s, -this.camX * 0.6 * s, 0);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = c.surface;
    for (const b of this.buildings) {
      if (b.x + b.w < this.camX * 0.6 - 10 || b.x > this.camX * 0.6 + this.viewW + 10) continue;
      ctx.fillRect(b.x, GROUND - b.h, b.w, b.h);
    }
    ctx.globalAlpha = 1;

    ctx.setTransform(s, 0, 0, s, -this.camX * 0.8 * s, 0);
    ctx.font = `700 64px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = c.text;
    ctx.globalAlpha = 0.045;
    for (const z of this.level.zones) {
      ctx.fillText(z.name.toUpperCase(), z.x * 0.8 + 40, 96);
    }
    ctx.globalAlpha = 1;

    // World layer.
    ctx.setTransform(s, 0, 0, s, -this.camX * s, 0);
    this.drawHints();
    this.drawGround();
    for (const pl of this.level.platforms) this.drawPlatform(pl.x, pl.y, pl.w);
    for (const z of this.level.zones) this.drawSign(z);
    for (const k of this.level.kiosks) this.drawKiosk(k.x, k.id);
    this.drawFinish();
    for (const t of this.tokens) this.drawToken(t);
    for (const b of this.bugs) this.drawBug(b);
    this.drawPlayer();
    for (const q of this.particles) {
      ctx.globalAlpha = Math.max(0, q.life / 0.6);
      ctx.fillStyle = q.color;
      ctx.fillRect(q.x - 1.5, q.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
  }

  private drawHints(): void {
    const { ctx, palette: c } = this;
    ctx.font = `500 10px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = c.subtle;
    for (const h of this.level.hints) ctx.fillText(this.touch ? h.touch : h.keys, h.x, h.y);
    ctx.textAlign = 'start';
  }

  private drawGround(): void {
    const { ctx, palette: c } = this;
    const x = Math.max(0, this.camX - 10);
    const w = this.viewW + 20;
    ctx.fillStyle = c.surface;
    ctx.fillRect(x, GROUND, w, VIEW_H - GROUND);
    ctx.fillStyle = c.border;
    ctx.fillRect(x, GROUND, w, 1.5);
    // Little ticks so movement reads even on empty stretches.
    ctx.fillStyle = c.border;
    for (let tx = Math.floor(x / 24) * 24; tx < x + w; tx += 24) ctx.fillRect(tx, GROUND + 8, 8, 1.5);
  }

  private drawPlatform(x: number, y: number, w: number): void {
    const { ctx, palette: c } = this;
    if (x + w < this.camX - 20 || x > this.camX + this.viewW + 20) return;
    ctx.fillStyle = c.surface2;
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.accent;
    ctx.globalAlpha = 0.6;
    ctx.fillRect(x + 4, y, w - 8, 1.5);
    ctx.globalAlpha = 1;
  }

  private drawSign(z: Zone): void {
    const { ctx, palette: c } = this;
    if (z.x + 220 < this.camX || z.x - 20 > this.camX + this.viewW) return;
    ctx.font = `600 11px ${FONT_DISPLAY}`;
    const w = Math.max(ctx.measureText(z.name).width, 40) + 20;
    const top = GROUND - 74;
    ctx.fillStyle = c.border;
    ctx.fillRect(z.x + 6, top + 30, 3, GROUND - top - 30);
    ctx.fillStyle = c.surface2;
    ctx.strokeStyle = c.border;
    ctx.beginPath();
    ctx.roundRect(z.x, top, w, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.accent;
    ctx.font = `500 8px ${FONT_MONO}`;
    ctx.fillText(z.years, z.x + 10, top + 13);
    ctx.fillStyle = c.text;
    ctx.font = `600 11px ${FONT_DISPLAY}`;
    ctx.fillText(z.name, z.x + 10, top + 27);
  }

  private drawKiosk(x: number, id: string): void {
    const { ctx, palette: c } = this;
    if (x + 40 < this.camX || x - 40 > this.camX + this.viewW) return;
    const near = this.nearKiosk === id;
    const seen = this.seenKiosks.has(id);
    const top = GROUND - 52;
    ctx.fillStyle = c.border;
    ctx.fillRect(x - 2, top + 28, 4, 24);
    ctx.fillRect(x - 11, GROUND - 3, 22, 3);
    ctx.fillStyle = c.surface2;
    ctx.strokeStyle = near ? c.accent : c.border;
    ctx.lineWidth = near ? 1.5 : 1;
    ctx.beginPath();
    ctx.roundRect(x - 21, top, 42, 30, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.accent;
    ctx.globalAlpha = near ? 0.55 : 0.22 + Math.sin(this.time * 2 + x) * 0.05;
    ctx.beginPath();
    ctx.roundRect(x - 17, top + 4, 34, 22, 3);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (seen) {
      ctx.strokeStyle = c.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 6, top + 15);
      ctx.lineTo(x - 1.5, top + 19.5);
      ctx.lineTo(x + 7, top + 10);
      ctx.stroke();
    } else {
      ctx.fillStyle = c.text;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(x - 12, top + 9, 14, 2);
      ctx.fillRect(x - 12, top + 14, 22, 2);
      ctx.fillRect(x - 12, top + 19, 10, 2);
      ctx.globalAlpha = 1;
    }
    if (near) {
      const label = this.touch ? 'Open' : 'E';
      ctx.font = `600 9px ${FONT_UI}`;
      const w = ctx.measureText(label).width + 12;
      const by = top - 18 + Math.sin(this.time * 5) * 1.5;
      ctx.fillStyle = c.fill;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, by, w, 14, 7);
      ctx.fill();
      ctx.fillStyle = c.ink;
      ctx.textAlign = 'center';
      ctx.fillText(label, x, by + 10);
      ctx.textAlign = 'start';
    }
  }

  private drawFinish(): void {
    const { ctx, palette: c } = this;
    const x = this.level.finishX;
    if (x + 80 < this.camX || x - 20 > this.camX + this.viewW) return;
    const top = GROUND - 92;
    const glow = ctx.createLinearGradient(0, top, 0, GROUND);
    glow.addColorStop(0, 'transparent');
    glow.addColorStop(1, c.accent);
    ctx.globalAlpha = 0.28 + Math.sin(this.time * 2.5) * 0.06;
    ctx.fillStyle = glow;
    ctx.fillRect(x + 6, top + 6, 58, GROUND - top - 6);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x + 4, top + 4, 62, GROUND - top, [30, 30, 0, 0]);
    ctx.stroke();
    ctx.font = `600 10px ${FONT_DISPLAY}`;
    ctx.fillStyle = c.text;
    ctx.textAlign = 'center';
    ctx.fillText('Let’s talk', x + 35, top - 8);
    ctx.textAlign = 'start';
  }

  private drawToken(t: Token): void {
    const { ctx, palette: c } = this;
    if (t.taken) return;
    ctx.font = `600 8.5px ${FONT_UI}`;
    if (!t.w) t.w = ctx.measureText(t.label).width + 14;
    if (t.x + t.w < this.camX || t.x - t.w > this.camX + this.viewW) return;
    const y = t.y + Math.sin(this.time * 3 + t.phase) * 2.5;
    ctx.fillStyle = c.surface;
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(t.x - t.w / 2, y - 8, t.w, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.text;
    ctx.textAlign = 'center';
    ctx.fillText(t.label, t.x, y + 3);
    ctx.textAlign = 'start';
  }

  private drawBug(b: Bug): void {
    const { ctx, palette: c } = this;
    if (b.x + 30 < this.camX || b.x - 30 > this.camX + this.viewW) return;
    const top = b.y - BUG_H;
    if (b.fixedAt !== null) {
      const age = this.time - b.fixedAt;
      if (age > 1.2) return;
      ctx.globalAlpha = 1 - age / 1.2;
      ctx.fillStyle = c.success;
      ctx.font = `700 12px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.fillText('✓ fixed', b.x + BUG_W / 2, top - age * 30);
      ctx.textAlign = 'start';
      ctx.globalAlpha = 1;
      return;
    }
    const step = Math.sin(this.time * 18 + b.x) * 1.5;
    ctx.strokeStyle = BUG_COLOR;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const lx = b.x + 5 + i * 4;
      ctx.moveTo(lx, top + 8);
      ctx.lineTo(lx - 2 + (i % 2 ? step : -step), b.y);
    }
    ctx.stroke();
    ctx.fillStyle = BUG_COLOR;
    ctx.beginPath();
    ctx.ellipse(b.x + BUG_W / 2, top + 6, BUG_W / 2, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.bg;
    ctx.fillRect(b.x + BUG_W / 2 - 0.5, top + 1.5, 1, 9);
    const eyeX = b.dir > 0 ? b.x + BUG_W - 4 : b.x + 4;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(eyeX, top + 4.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawPlayer(): void {
    const { ctx, palette: c } = this;
    const p = this.player;
    if (p.hurt > 0 && Math.floor(this.time * 16) % 2) return;
    const stretch = 1 - p.squash;
    const h = 20 * stretch;
    const w = PLAYER_W * (1 + p.squash * 0.6);
    const x = p.x + (PLAYER_W - w) / 2;
    const y = p.y + 20 - h;

    // Legs
    ctx.fillStyle = c.fill;
    const swing = Math.sin(p.walk * 6) * 2.5;
    const legY = p.y + 20;
    ctx.fillRect(p.x + 4, legY, 3.5, p.onGround ? 4 + Math.max(0, swing) * 0.4 : 3);
    ctx.fillRect(p.x + PLAYER_W - 7.5, legY, 3.5, p.onGround ? 4 + Math.max(0, -swing) * 0.4 : 3);

    // Body and visor
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 4, w - 6, 8, 3);
    ctx.fill();
    ctx.fillStyle = c.fill;
    const look = p.face * 1.5;
    ctx.fillRect(x + w / 2 - 4 + look, y + 6.5, 2.5, 3);
    ctx.fillRect(x + w / 2 + 1.5 + look, y + 6.5, 2.5, 3);
    // Initials on the chest
    ctx.fillStyle = c.ink;
    ctx.font = `700 5.5px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.fillText('DP', x + w / 2, y + h - 2.5);
    ctx.textAlign = 'start';
  }
}
