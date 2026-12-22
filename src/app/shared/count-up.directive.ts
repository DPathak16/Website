import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';

const DURATION = 1100;

/** The text at a point in the count: "5+" runs 0+ to 5+, and a range like "14–19" runs 14–14 to 14–19. */
export function countText(final: string, progress: number): string {
  const numbers = final.match(/\d+/g);
  if (!numbers) return final;
  const end = Number(numbers[numbers.length - 1]);
  const start = numbers.length > 1 ? Number(numbers[0]) : 0;
  const at = final.lastIndexOf(numbers[numbers.length - 1]);
  const value = Math.round(start + (end - start) * progress);
  return final.slice(0, at) + value + final.slice(at + String(end).length);
}

/**
 * Counts the last number in its text up to its value, once, as it scrolls into view. The real value is in the
 * HTML until the moment the count starts, so search engines and anyone who never scrolls there get it right.
 * Skipped for people who prefer reduced motion, and for numbers already on screen when the page appears
 * (unless the intro is still covering them).
 */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
      const root = document.documentElement.classList;
      const covered = () => root.contains('intro') && !root.contains('intro-out');
      const onScreen = this.el.getBoundingClientRect().top < window.innerHeight;
      if (onScreen && !covered()) return;

      const final = this.el.textContent ?? '';
      let frame = 0;
      zone.runOutsideAngular(() => {
        const observer = new IntersectionObserver((entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          observer.disconnect();
          let started = 0;
          const step = (now: number) => {
            if (!started || covered()) started = now;
            const t = Math.min(1, (now - started) / DURATION);
            this.el.textContent = t < 1 ? countText(final, 1 - (1 - t) ** 3) : final;
            if (t < 1) frame = requestAnimationFrame(step);
          };
          frame = requestAnimationFrame(step);
        });
        observer.observe(this.el);
        destroyRef.onDestroy(() => {
          observer.disconnect();
          cancelAnimationFrame(frame);
        });
      });
    });
  }
}
