import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';

/**
 * Fades an element up as it scrolls into view.
 * Browser-only and progressive: prerendered HTML stays fully visible, elements already
 * on screen are left alone, and reduced-motion users see no animation.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnDestroy {
  /** Stagger delay in milliseconds. */
  readonly revealDelay = input(0);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const el = this.el.nativeElement;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion || !('IntersectionObserver' in window)) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', `${this.revealDelay()}ms`);
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            el.classList.add('is-visible');
            this.observer?.disconnect();
          }
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      this.observer.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
