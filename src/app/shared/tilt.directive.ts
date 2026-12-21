import { Directive, ElementRef, NgZone, OnDestroy, afterNextRender, inject } from '@angular/core';

const MAX_TILT_DEG = 4;

/**
 * Tilts a card slightly toward the pointer and moves a soft spotlight with it.
 * Only on devices with a fine, hovering pointer, and never for reduced-motion users.
 * Listeners run outside Angular so pointer movement doesn't trigger change detection.
 */
@Directive({ selector: '[appTilt]', host: { class: 'tilt' } })
export class TiltDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private cleanup?: () => void;

  constructor() {
    afterNextRender(() => {
      const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!canHover) return;

      const el = this.el.nativeElement;
      let frame = 0;

      const onMove = (event: PointerEvent) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;
          el.style.setProperty('--mx', `${x * 100}%`);
          el.style.setProperty('--my', `${y * 100}%`);
          if (!reduceMotion) {
            el.style.setProperty('--ry', `${(x - 0.5) * 2 * MAX_TILT_DEG}deg`);
            el.style.setProperty('--rx', `${(0.5 - y) * 2 * MAX_TILT_DEG}deg`);
            el.classList.add('tilting');
          }
        });
      };

      const onLeave = () => {
        cancelAnimationFrame(frame);
        el.classList.remove('tilting');
        el.style.removeProperty('--rx');
        el.style.removeProperty('--ry');
      };

      this.zone.runOutsideAngular(() => {
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
      });

      this.cleanup = () => {
        cancelAnimationFrame(frame);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      };
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
