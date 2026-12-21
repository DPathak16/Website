import { ChangeDetectionStrategy, Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { NAV_LINKS, PROFILE } from '../../data/portfolio';
import { CommandPaletteService } from '../../shared/command-palette.service';
import { IconComponent } from '../../shared/icon.component';
import { ThemeService } from '../../shared/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [IconComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:resize)': 'onScroll()',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class NavbarComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly palette = inject(CommandPaletteService);
  protected readonly links = NAV_LINKS;
  protected readonly resumeUrl = PROFILE.resumeUrl;

  /** The app-style tab bar shown at the bottom of phone screens. */
  protected readonly tabs = [
    { id: 'top', label: 'Home', icon: 'home' },
    { id: 'skills', label: 'Skills', icon: 'layers' },
    { id: 'experience', label: 'Work', icon: 'briefcase' },
    { id: 'projects', label: 'Projects', icon: 'layout' },
    { id: 'contact', label: 'Contact', icon: 'mail' },
  ] as const;

  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly active = signal('');
  /** Shown as ⌘K on Apple devices and Ctrl K elsewhere; set after hydration so the server markup matches. */
  protected readonly shortcut = signal('⌘K');

  /** The tab for the section being read: education counts as Work, the game as Projects, and anything above Skills as Home. */
  protected readonly activeTab = computed(() => {
    const active = this.active();
    const id = active === 'education' ? 'experience' : active === 'play' ? 'projects' : active;
    return this.tabs.some((tab) => tab.id === id) ? id : 'top';
  });

  constructor() {
    afterNextRender(() => {
      this.onScroll();
      if (!/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) this.shortcut.set('Ctrl K');
    });
  }

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 12);
    this.active.set(this.sectionAtReadingLine());
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  /** The nav section that spans a line just above the middle of the viewport, if any. */
  private sectionAtReadingLine(): string {
    // The last section can be too short to reach the reading line, so count the page bottom as it.
    const page = document.documentElement;
    if (window.innerHeight + window.scrollY >= page.scrollHeight - 4) return this.links[this.links.length - 1].id;
    const line = window.innerHeight * 0.45;
    for (const id of [...this.links.map((link) => link.id), 'play']) {
      const rect = document.getElementById(id)?.getBoundingClientRect();
      if (rect && rect.top <= line && rect.bottom > line) return id;
    }
    return '';
  }
}
