import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, effect, inject } from '@angular/core';
import { ThemeService } from '../../shared/theme.service';

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** The drift the dot settles back to after being pushed. */
  dx: number;
  dy: number;
  r: number;
}

const REACH = 150;
const PUSH = 420;
const MARGIN = 24;

/**
 * Faint dots, joined by lines when close, drifting behind the hero and easing away from the mouse.
 * Draws only while the hero is on screen, and stays blank for people who prefer reduced motion.
 */
@Directive({ selector: 'canvas[appHeroField]' })
export class HeroFieldDirective {
  private readonly canvas = inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;
  private dots: Dot[] = [];
  private width = 0;
  private height = 0;
  private color = '';
  private mouse: { x: number; y: number } | null = null;

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);
    const theme = inject(ThemeService);

    // Re-read the accent when the theme changes, on the next frame drawn.
    effect(() => {
      theme.theme();
      this.color = '';
    });

    afterNextRender(() => {
      const ctx = this.canvas.getContext('2d');
      if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      zone.runOutsideAngular(() => {
        const hero = this.canvas.closest<HTMLElement>('section') ?? this.canvas;
        let frame = 0;
        let last = 0;
        const loop = (now: number) => {
          this.move(Math.min(0.05, (now - last) / 1000));
          last = now;
          this.draw(ctx);
          frame = requestAnimationFrame(loop);
        };
        const stop = () => cancelAnimationFrame(frame);

        const resizer = new ResizeObserver(([entry]) => {
          this.resize(ctx, entry.contentRect.width, entry.contentRect.height);
          this.draw(ctx);
        });
        const visible = new IntersectionObserver(([entry]) => {
          stop();
          if (!entry.isIntersecting) return;
          last = performance.now();
          frame = requestAnimationFrame(loop);
        });
        const onMove = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse') return;
          const box = this.canvas.getBoundingClientRect();
          this.mouse = { x: event.clientX - box.left, y: event.clientY - box.top };
        };
        const onLeave = () => (this.mouse = null);

        resizer.observe(this.canvas);
        visible.observe(this.canvas);
        hero.addEventListener('pointermove', onMove, { passive: true });
        hero.addEventListener('pointerleave', onLeave);
        this.canvas.classList.add('on');

        destroyRef.onDestroy(() => {
          stop();
          resizer.disconnect();
          visible.disconnect();
          hero.removeEventListener('pointermove', onMove);
          hero.removeEventListener('pointerleave', onLeave);
        });
      });
    });
  }

  private resize(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep the dots where they are, relative to the new size, and add or drop to match its area.
    for (const d of this.dots) {
      d.x *= width / this.width;
      d.y *= height / this.height;
    }
    this.width = width;
    this.height = height;
    const count = Math.round(Math.min(80, Math.max(22, (width * height) / 15000)));
    this.dots.length = Math.min(this.dots.length, count);
    while (this.dots.length < count) this.dots.push(this.newDot());
  }

  private newDot(): Dot {
    const angle = Math.random() * Math.PI * 2;
    const speed = 5 + Math.random() * 9;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    return { x: Math.random() * this.width, y: Math.random() * this.height, vx: dx, vy: dy, dx, dy, r: 1 + Math.random() };
  }

  private move(dt: number): void {
    const settle = Math.min(1, dt * 1.6);
    for (const d of this.dots) {
      if (this.mouse) {
        const ox = d.x - this.mouse.x;
        const oy = d.y - this.mouse.y;
        const distance = Math.hypot(ox, oy) || 1;
        if (distance < REACH) {
          const push = (1 - distance / REACH) ** 2 * PUSH * dt;
          d.vx += (ox / distance) * push;
          d.vy += (oy / distance) * push;
        }
      }
      d.vx += (d.dx - d.vx) * settle;
      d.vy += (d.dy - d.vy) * settle;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      // Leaving one side brings a dot back on the other, just out of sight.
      if (d.x < -MARGIN) d.x = this.width + MARGIN;
      else if (d.x > this.width + MARGIN) d.x = -MARGIN;
      if (d.y < -MARGIN) d.y = this.height + MARGIN;
      else if (d.y > this.height + MARGIN) d.y = -MARGIN;
    }
  }

  private draw(ctx: CanvasRenderingContext2D): void {
    this.color ||= getComputedStyle(this.canvas).getPropertyValue('--accent').trim();
    const reach = this.width < 700 ? 100 : 135;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.strokeStyle = ctx.fillStyle = this.color;
    ctx.lineWidth = 1;
    this.dots.forEach((a, i) => {
      for (let j = i + 1; j < this.dots.length; j++) {
        const b = this.dots[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance >= reach) continue;
        ctx.globalAlpha = (1 - distance / reach) * 0.28;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}
