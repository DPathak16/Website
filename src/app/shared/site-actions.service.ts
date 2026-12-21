import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { PROFILE } from '../data/portfolio';
import { slideOffset } from './carousel.directive';
import { ThemeService } from './theme.service';

/**
 * Actions shared by the terminal, the command palette and the skill explorer.
 * Browser-only: these run in response to user input, never during prerendering.
 */
@Injectable({ providedIn: 'root' })
export class SiteActions {
  private readonly doc = inject(DOCUMENT);
  private readonly theme = inject(ThemeService);

  /** Emits just before a jump to a section, so overlays such as the terminal sheet can close first. */
  readonly navigating = new Subject<void>();

  /** Scrolls to an element by id and briefly highlights it. Returns false if it isn't on the page. */
  scrollTo(id: string, flash = false): boolean {
    const el = this.doc.getElementById(id);
    if (!el) return false;
    this.navigating.next();
    // On phones, cards sit in swipeable rows: bring the card's slide into view sideways too.
    const track = el.closest<HTMLElement>('[data-carousel]');
    if (track && track.scrollWidth > track.clientWidth) {
      let slide = el;
      while (slide.parentElement && slide.parentElement !== track) slide = slide.parentElement;
      track.scrollTo({ left: slideOffset(track, slide) });
    }
    // Use layout offsets rather than scrollIntoView: cards that haven't scroll-revealed yet are
    // still translated 24px down, which would make the page stop short and tuck them under the nav.
    let top = 0;
    for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
      top += node.offsetTop;
    }
    const navOffset = parseFloat(getComputedStyle(this.doc.documentElement).scrollPaddingTop) || 0;
    window.scrollTo({ top: Math.max(0, top - navOffset) });
    if (flash) {
      el.classList.remove('flash');
      // Restart the animation if the same element is flashed twice in a row.
      void el.offsetWidth;
      el.classList.add('flash');
      setTimeout(() => el.classList.remove('flash'), 1600);
    }
    return true;
  }

  async copyEmail(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      return true;
    } catch {
      return false;
    }
  }

  open(url: string): void {
    if (url.startsWith('mailto:')) {
      this.doc.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener');
    }
  }

  openResume(): void {
    this.open(PROFILE.resumeUrl);
  }

  toggleTheme(): void {
    this.theme.toggle();
  }

  setTheme(theme: 'dark' | 'light'): void {
    if (this.theme.theme() !== theme) this.theme.toggle();
  }
}
