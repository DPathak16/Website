import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NAV_LINKS, PROFILE, PROJECTS, SOCIAL_LINKS } from '../../data/portfolio';
import { CommandPaletteService } from '../../shared/command-palette.service';
import { IconComponent, IconName } from '../../shared/icon.component';
import { SiteActions } from '../../shared/site-actions.service';
import { SkillFocusService } from '../../shared/skill-focus.service';
import { ThemeService } from '../../shared/theme.service';

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: IconName;
  keywords?: string;
  run: () => void;
}

/** ⌘K / Ctrl+K menu to jump anywhere on the page or run a quick action. */
@Component({
  selector: 'app-command-palette',
  imports: [IconComponent],
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onGlobalKeydown($event)' },
})
export class CommandPaletteComponent {
  protected readonly palette = inject(CommandPaletteService);
  private readonly actions = inject(SiteActions);
  private readonly focus = inject(SkillFocusService);
  private readonly theme = inject(ThemeService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  protected readonly query = signal('');
  protected readonly active = signal(0);
  private returnFocus: HTMLElement | null = null;

  private readonly items = computed<PaletteItem[]>(() => [
    ...[{ id: 'top', label: 'Home' }, ...NAV_LINKS.slice(0, 1), { id: 'services', label: 'What I do' }, ...NAV_LINKS.slice(1)].map(
      (link): PaletteItem => ({
        id: `nav-${link.id}`,
        group: 'Navigate',
        label: link.label,
        icon: 'arrow-right',
        keywords: 'go section',
        run: () => this.actions.scrollTo(link.id),
      }),
    ),
    {
      id: 'copy-email',
      group: 'Actions',
      label: 'Copy email address',
      hint: PROFILE.email,
      icon: 'copy',
      keywords: 'contact mail clipboard',
      run: () => void this.actions.copyEmail(),
    },
    {
      id: 'send-email',
      group: 'Actions',
      label: 'Send me an email',
      icon: 'mail',
      keywords: 'contact hire',
      run: () => this.actions.open(`mailto:${PROFILE.email}`),
    },
    {
      id: 'resume',
      group: 'Actions',
      label: 'Download résumé',
      hint: 'PDF',
      icon: 'download',
      keywords: 'resume cv',
      run: () => this.actions.openResume(),
    },
    {
      id: 'theme',
      group: 'Actions',
      label: this.theme.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
      icon: this.theme.theme() === 'dark' ? 'sun' : 'moon',
      keywords: 'mode color appearance',
      run: () => this.actions.toggleTheme(),
    },
    {
      id: 'play',
      group: 'Actions',
      label: 'Play the career game',
      icon: 'gamepad',
      keywords: 'game fun interactive explore',
      run: () => this.actions.play(),
    },
    {
      id: 'terminal',
      group: 'Actions',
      label: 'Open the terminal',
      icon: 'code',
      keywords: 'console command shell',
      run: () => {
        this.actions.scrollTo('top');
        document.querySelector<HTMLInputElement>('app-terminal input')?.focus({ preventScroll: true });
      },
    },
    ...SOCIAL_LINKS.filter((l) => l.icon !== 'mail').map(
      (link): PaletteItem => ({
        id: `social-${link.label}`,
        group: 'Actions',
        label: `Open ${link.label}`,
        icon: link.icon,
        keywords: 'profile social',
        run: () => this.actions.open(link.url),
      }),
    ),
    ...PROJECTS.map(
      (project): PaletteItem => ({
        id: `project-${project.id}`,
        group: 'Projects',
        label: project.name,
        hint: project.category,
        icon: project.icon,
        keywords: `${project.company} ${project.tags.join(' ')} case study`,
        run: () => this.actions.openProject(project.id),
      }),
    ),
    ...this.focus.explorable.map(
      ({ skill, roles, projects }): PaletteItem => ({
        id: `skill-${skill.name}`,
        group: 'Explore skills',
        label: `Where I used ${skill.name}`,
        hint: `${roles.length + projects.length}`,
        icon: 'search',
        keywords: 'skill technology stack',
        run: () => {
          this.focus.select(skill.name);
          setTimeout(() => this.actions.scrollTo('skill-explorer'));
        },
      }),
    ),
  ]);

  protected readonly results = computed(() => {
    const terms = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return this.items();
    return this.items().filter((item) => {
      const haystack = `${item.label} ${item.group} ${item.hint ?? ''} ${item.keywords ?? ''}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  });

  constructor() {
    effect(() => {
      const open = this.palette.isOpen();
      const dialog = this.dialog()?.nativeElement;
      if (!this.isBrowser || !dialog) return;
      if (open && !dialog.open) {
        this.returnFocus = document.activeElement as HTMLElement | null;
        this.query.set('');
        this.active.set(0);
        this.search().nativeElement.value = '';
        dialog.showModal();
        this.search().nativeElement.focus();
      } else if (!open && dialog.open) {
        dialog.close();
      }
    });
  }

  protected onGlobalKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.palette.toggle();
    }
  }

  /** Fires for Esc, backdrop clicks and programmatic closes alike. */
  protected onClosed(): void {
    this.palette.close();
    this.returnFocus?.focus({ preventScroll: true });
    this.returnFocus = null;
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog()?.nativeElement) this.palette.close();
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;
    if (!count) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.active.update((i) => (i + step + count) % count);
      this.scrollActiveIntoView();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.run(this.results()[this.active()]);
    }
  }

  protected run(item: PaletteItem | undefined): void {
    if (!item) return;
    this.returnFocus = null; // the action decides where focus and scroll go next
    this.palette.close();
    setTimeout(() => item.run());
  }

  protected optionId(item: PaletteItem): string {
    return `cmd-${item.id.replace(/[^a-z0-9-]/gi, '-')}`;
  }

  private scrollActiveIntoView(): void {
    setTimeout(() => this.list().nativeElement.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }));
  }
}
