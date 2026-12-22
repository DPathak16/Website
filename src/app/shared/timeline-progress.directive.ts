import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';

/** How far down the window the line reaches, as a share of its height. */
const READING_LINE = 0.6;

/**
 * Draws a timeline's line down as the page scrolls and lights each `.marker` when the line reaches it.
 * It only measures and sets `--rail-*` and `.lit`; the look is the host component's CSS. Prerendered HTML and
 * people who prefer reduced motion get the plain timeline. Runs outside Angular: scrolling changes no state.
 */
@Directive({ selector: '[appTimelineProgress]' })
export class TimelineProgressDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
      const markers = [...this.el.querySelectorAll<HTMLElement>('.marker')];
      if (markers.length < 2) return;

      let frame = 0;
      const update = () => {
        frame = 0;
        // Measured against each item, not the page: items slide up as they scroll-reveal, their slots don't.
        const centers = markers.map((marker) => {
          const item = marker.parentElement!;
          const box = marker.getBoundingClientRect();
          return item.offsetTop + box.top - item.getBoundingClientRect().top + box.height / 2;
        });
        const first = markers[0].getBoundingClientRect();
        const start = centers[0];
        const length = centers[centers.length - 1] - start;
        const reached = window.innerHeight * READING_LINE - this.el.getBoundingClientRect().top;
        const progress = length > 0 ? Math.min(1, Math.max(0, (reached - start) / length)) : 0;

        this.el.style.setProperty('--rail-left', `${first.left + first.width / 2 - this.el.getBoundingClientRect().left}px`);
        this.el.style.setProperty('--rail-top', `${start}px`);
        this.el.style.setProperty('--rail-length', `${length}px`);
        this.el.style.setProperty('--rail-progress', progress.toFixed(4));
        markers.forEach((marker, i) => marker.classList.toggle('lit', reached >= centers[i]));
      };
      const schedule = () => (frame ||= requestAnimationFrame(update));

      zone.runOutsideAngular(() => {
        // Only listens while the timeline is on screen.
        const observer = new IntersectionObserver(([entry]) => {
          const change = entry.isIntersecting ? 'addEventListener' : 'removeEventListener';
          window[change]('scroll', schedule, { passive: true } as AddEventListenerOptions);
          window[change]('resize', schedule);
          schedule();
        });
        observer.observe(this.el);
        destroyRef.onDestroy(() => {
          observer.disconnect();
          cancelAnimationFrame(frame);
          window.removeEventListener('scroll', schedule);
          window.removeEventListener('resize', schedule);
        });
      });
    });
  }
}
