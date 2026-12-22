import { DestroyRef, Directive, ElementRef, effect, inject, input, signal, untracked } from '@angular/core';

/** How far a swipeable row must scroll for `slide` to sit at its start edge. */
export function slideOffset(track: HTMLElement, slide: HTMLElement): number {
  const pad = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
  return slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft - pad;
}

/**
 * Tracks which slide of a swipeable row is in view, for the dots and counter shown on phones.
 * The layout itself is CSS (`.carousel`); where the row doesn't scroll (tablet and desktop)
 * this does nothing.
 */
@Directive({
  selector: '[appCarousel]',
  exportAs: 'carousel',
  host: { 'data-carousel': '', '(scroll)': 'onScroll()' },
})
export class CarouselDirective {
  /** Optional key, such as the active filter: when it changes, the row returns to its first slide. */
  readonly resetKey = input<unknown>(null, { alias: 'appCarousel' });
  readonly index = signal(0);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private frame = 0;

  constructor() {
    let first = true;
    effect(() => {
      this.resetKey();
      if (first) {
        first = false;
        return;
      }
      untracked(() => {
        this.el.scrollTo({ left: 0, behavior: 'instant' });
        this.index.set(0);
      });
    });
    // The frame is only ever set in the browser; prerendering has no animation frames.
    inject(DestroyRef).onDestroy(() => this.frame && cancelAnimationFrame(this.frame));
  }

  go(i: number): void {
    const slide = this.el.children[i] as HTMLElement | undefined;
    if (slide) this.el.scrollTo({ left: slideOffset(this.el, slide), behavior: 'smooth' });
  }

  protected onScroll(): void {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.index.set(this.nearest()));
  }

  private nearest(): number {
    const slides = Array.from(this.el.children) as HTMLElement[];
    const max = this.el.scrollWidth - this.el.clientWidth;
    if (max > 2 && this.el.scrollLeft >= max - 2) return Math.max(0, slides.length - 1);
    let best = 0;
    let bestDistance = Infinity;
    slides.forEach((slide, i) => {
      const distance = Math.abs(slideOffset(this.el, slide) - this.el.scrollLeft);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    return best;
  }
}
