import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

/**
 * Light/dark theme. An inline script in index.html applies the saved theme before
 * first paint; this service keeps it in sync after that.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly theme = signal<Theme>('dark');
  private spreading?: ViewTransition;

  constructor() {
    if (this.isBrowser) {
      const current = this.doc.documentElement.getAttribute('data-theme');
      this.theme.set(current === 'light' ? 'light' : 'dark');
    }
  }

  /** Switches theme. Where the browser can, the new theme spreads out in a circle from the theme button. */
  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    const canSpread =
      'startViewTransition' in this.doc &&
      !this.doc.hidden &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (canSpread) this.spread(next);
    else this.apply(next);
  }

  private spread(next: Theme): void {
    const root = this.doc.documentElement;
    const button = this.doc.querySelector('.theme-toggle')?.getBoundingClientRect();
    const x = button ? button.left + button.width / 2 : window.innerWidth / 2;
    const y = button ? button.top + button.height / 2 : 0;
    // Far enough to reach the farthest corner of the window.
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    root.classList.add('theme-transition');
    const transition = this.doc.startViewTransition(() => this.apply(next));
    this.spreading = transition;
    transition.ready.then(
      () =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 550, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      () => {
        // Skipped, for example by a second click; the theme has still changed.
      },
    );
    const done = () => {
      if (this.spreading === transition) root.classList.remove('theme-transition');
    };
    transition.finished.then(done, done);
  }

  private apply(next: Theme): void {
    this.theme.set(next);
    this.doc.documentElement.setAttribute('data-theme', next);
    this.doc
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#0b0b0d' : '#f7f5f1');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be unavailable (private mode); the theme still applies for this visit.
    }
  }
}
