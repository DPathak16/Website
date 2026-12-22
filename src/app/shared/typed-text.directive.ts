import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject, input } from '@angular/core';

const START_DELAY = 3200;
const HOLD = 1900;
const TYPE = 55;
const ERASE = 28;
/** A zero-width space: with no text at all, the line would lose its baseline and jump. */
const EMPTY = '\u200b';

/**
 * Types its way through a few phrases once, then settles back on the first, which is also what's in the
 * prerendered HTML. Decorative: hide it from screen readers and give them the phrases as plain text.
 * Stays still for people who prefer reduced motion.
 */
@Directive({ selector: '[appTypedText]' })
export class TypedTextDirective {
  readonly phrases = input.required<readonly string[]>({ alias: 'appTypedText' });

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    const zone = inject(NgZone);
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));

    afterNextRender(() => {
      const phrases = this.phrases();
      if (phrases.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // Outside Angular: a keystroke changes no state, so it shouldn't re-check the page.
      zone.runOutsideAngular(() => this.wait(START_DELAY, () => this.swap([...phrases.slice(1), phrases[0]])));
    });
  }

  private swap([next, ...rest]: string[]): void {
    this.el.classList.add('typing');
    this.erase(() =>
      this.type(next, 1, () => {
        if (rest.length) this.wait(HOLD, () => this.swap(rest));
        else this.wait(HOLD / 2, () => this.el.classList.remove('typing'));
      }),
    );
  }

  private erase(then: () => void): void {
    const text = this.el.textContent ?? '';
    if (text === EMPTY) return this.wait(TYPE * 3, then);
    this.el.textContent = text.slice(0, -1) || EMPTY;
    this.wait(ERASE, () => this.erase(then));
  }

  private type(phrase: string, length: number, then: () => void): void {
    this.el.textContent = phrase.slice(0, length);
    if (length >= phrase.length) return then();
    this.wait(TYPE, () => this.type(phrase, length + 1, then));
  }

  private wait(ms: number, then: () => void): void {
    this.timer = setTimeout(then, ms);
  }
}
