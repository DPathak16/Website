import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { PROFILE, PROJECTS, type Project } from '../../data/portfolio';
import { CommandPaletteService } from '../../shared/command-palette.service';
import { IconComponent } from '../../shared/icon.component';
import { SeoService } from '../../shared/seo.service';
import { ThemeService } from '../../shared/theme.service';
import { CareerGame, GameEvents, readPalette } from './career-game';
import { clearSavedGame, readSavedGame, writeSavedGame } from './game-save';
import { Zone, buildLevel } from './level';

type Phase = 'intro' | 'playing' | 'paused' | 'project' | 'done';

const LEFT = ['ArrowLeft', 'a', 'A'];
const RIGHT = ['ArrowRight', 'd', 'D'];
const JUMP = ['ArrowUp', 'w', 'W', ' '];
const OPEN = ['ArrowDown', 's', 'S', 'e', 'E', 'Enter'];

/** /play: Career Quest, a small platformer that tours my career. */
@Component({
  selector: 'app-play',
  imports: [RouterLink, PageHeaderComponent, IconComponent],
  templateUrl: './play.component.html',
  styleUrls: ['./play.component.css', './play-overlays.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'onKey($event, true)',
    '(window:keyup)': 'onKey($event, false)',
    '(document:visibilitychange)': 'onVisibility()',
    '(window:pagehide)': 'saveProgress()',
  },
})
export class PlayComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly palette = inject(CommandPaletteService);
  private readonly theme = inject(ThemeService);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly primary = viewChild<ElementRef<HTMLElement>>('primary');

  protected readonly level = buildLevel();
  protected readonly resumeUrl = PROFILE.resumeUrl;
  protected readonly phase = signal<Phase>('intro');
  protected readonly zone = signal<Zone>(this.level.zones[0]);
  protected readonly milestone = signal<Zone | null>(null);
  protected readonly toast = signal<{ text: string; tone: 'skill' | 'fixed' | 'ouch'; id: number } | null>(null);
  protected readonly near = signal<Project | null>(null);
  protected readonly project = signal<Project | null>(null);
  protected readonly skills = signal(0);
  protected readonly bugs = signal(0);
  protected readonly seen = signal<string[]>([]);
  protected readonly elapsed = signal('');
  protected readonly touch = signal(false);
  /** The game was picked up from a save, so the pause panel greets the player instead. */
  protected readonly welcomeBack = signal(false);
  /** Text for screen readers: milestones and nearby projects. */
  protected readonly announcement = signal('');
  protected readonly totals = {
    skills: this.level.tokens.length,
    bugs: this.level.bugs.length,
    projects: this.level.kiosks.length,
  };
  protected readonly progress = computed(() => this.level.zones.indexOf(this.zone()) / (this.level.zones.length - 1));

  private game?: CareerGame;
  private resizer?: ResizeObserver;
  /** The stage the game is drawing in; the view can be rebuilt with new elements. */
  private stageEl?: HTMLElement;
  private milestoneTimer?: ReturnType<typeof setTimeout>;
  private toastTimer?: ReturnType<typeof setTimeout>;
  private playStarted = 0;
  private playedMs = 0;

  constructor() {
    inject(SeoService).setPage({
      path: '/play',
      title: 'Career Quest',
      description:
        'A small platformer through Daksh Pathak’s career: collect the skills, fix the bugs and open the projects he built.',
    });

    afterNextRender(() => this.setup());
    afterRender(() => this.attachView());
    inject(DestroyRef).onDestroy(() => this.teardown());

    effect(() => {
      this.theme.theme();
      untracked(() => this.game?.setPalette(readPalette(this.doc.documentElement)));
    });
  }

  private setup(): void {
    this.touch.set(matchMedia('(pointer: coarse)').matches);
    const events: GameEvents = {
      zone: (index, first) => {
        const zone = this.level.zones[index];
        this.zone.set(zone);
        if (first) this.showMilestone(zone);
      },
      collect: (label) => {
        this.skills.update((n) => n + 1);
        this.showToast(`+ ${label}`, 'skill');
      },
      bug: (fixed) => {
        if (fixed) this.bugs.update((n) => n + 1);
        this.showToast(fixed ? 'Bug fixed!' : 'Ouch, a bug! Jump on it.', fixed ? 'fixed' : 'ouch');
      },
      near: (id) => {
        const project = PROJECTS.find((p) => p.id === id) ?? null;
        this.near.set(project);
        if (project) this.announcement.set(`${project.name}. ${this.touch() ? 'Tap Open' : 'Press E'} to read about it.`);
      },
      finish: () => this.finish(),
    };
    const canvas = this.canvas().nativeElement;
    this.game = new CareerGame(canvas, this.level, events, readPalette(this.doc.documentElement), this.touch());
    this.resizer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      this.game?.resize(width, height, window.devicePixelRatio);
    });
    this.attachView();
    this.restoreProgress();
    this.focusPrimary();
  }

  /** Keeps the game drawing in the stage on screen, even if the view was rebuilt after setup. */
  private attachView(): void {
    const stage = this.stage().nativeElement;
    if (!this.game || stage === this.stageEl) return;
    this.stageEl = stage;
    this.game.attach(this.canvas().nativeElement);
    this.resizer?.disconnect();
    this.resizer?.observe(stage);
  }

  private teardown(): void {
    this.saveProgress();
    this.game?.destroy();
    this.resizer?.disconnect();
    clearTimeout(this.milestoneTimer);
    clearTimeout(this.toastTimer);
  }

  // ---- Flow ------------------------------------------------------------------

  protected startGame(): void {
    if (this.phase() === 'done') this.restart();
    this.resume();
  }

  protected resume(): void {
    this.welcomeBack.set(false);
    this.phase.set('playing');
    this.playStarted = performance.now();
    this.game?.start();
    this.stage().nativeElement.focus({ preventScroll: true });
  }

  protected pause(): void {
    if (this.phase() !== 'playing') return;
    this.stopClock();
    this.game?.stop();
    this.phase.set('paused');
    this.focusPrimary();
  }

  protected restart(): void {
    this.stopClock();
    clearSavedGame();
    this.playedMs = 0;
    this.skills.set(0);
    this.bugs.set(0);
    this.seen.set([]);
    this.near.set(null);
    this.milestone.set(null);
    this.toast.set(null);
    this.game?.stop();
    this.game?.reset();
    this.resume();
  }

  protected openProject(): void {
    const project = this.near();
    if (!project || this.phase() !== 'playing') return;
    this.stopClock();
    this.game?.stop();
    this.project.set(project);
    this.seen.update((ids) => (ids.includes(project.id) ? ids : [...ids, project.id]));
    this.game?.markSeen(project.id);
    this.phase.set('project');
    this.focusPrimary();
  }

  protected closeProject(): void {
    this.project.set(null);
    this.resume();
  }

  private finish(): void {
    this.stopClock();
    this.game?.stop();
    const seconds = Math.round(this.playedMs / 1000);
    this.elapsed.set(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
    this.milestone.set(null);
    this.phase.set('done');
    clearSavedGame();
    this.announcement.set('You reached the end. Your results are on screen.');
    this.focusPrimary();
  }

  /** Keeps the player's spot for this visit, so leaving for a case study (or reloading) loses nothing. */
  protected saveProgress(): void {
    const game = this.game;
    const phase = this.phase();
    if (!game || phase === 'intro' || phase === 'done') return;
    const playing = phase === 'playing' ? performance.now() - this.playStarted : 0;
    writeSavedGame({ game: game.snapshot(), playedMs: this.playedMs + playing });
  }

  /** Picks up a saved game, paused, with a welcome-back panel. */
  private restoreProgress(): void {
    const saved = readSavedGame();
    if (!saved || !this.game?.restore(saved.game)) return;
    const stats = this.game.stats;
    this.skills.set(stats.skills);
    this.bugs.set(stats.bugs);
    this.seen.set(saved.game.kiosks.filter((id) => PROJECTS.some((p) => p.id === id)));
    this.playedMs = Math.max(0, Number(saved.playedMs) || 0);
    this.welcomeBack.set(true);
    this.phase.set('paused');
    this.announcement.set(`Welcome back. Your game is paused at ${this.zone().name}.`);
  }

  private stopClock(): void {
    if (this.phase() === 'playing') this.playedMs += performance.now() - this.playStarted;
  }

  private showMilestone(zone: Zone): void {
    this.milestone.set(zone);
    this.announcement.set(`${zone.years}: ${zone.title}, ${zone.org}.`);
    clearTimeout(this.milestoneTimer);
    this.milestoneTimer = setTimeout(() => this.milestone.set(null), 5500);
  }

  private showToast(text: string, tone: 'skill' | 'fixed' | 'ouch'): void {
    this.toast.set({ text, tone, id: performance.now() });
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 1300);
  }

  /** Overlays move focus to their main button once rendered, so Enter and Space work straight away. */
  private focusPrimary(): void {
    afterNextRender(() => this.primary()?.nativeElement.focus({ preventScroll: true }), { injector: this.injector });
  }

  // ---- Input -----------------------------------------------------------------

  protected onKey(event: KeyboardEvent, down: boolean): void {
    const game = this.game;
    if (!game || this.palette.isOpen() || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;

    if (key === 'Escape' && down) {
      if (this.phase() === 'playing') this.pause();
      else if (this.phase() === 'project') this.closeProject();
      else if (this.phase() === 'paused') this.resume();
      return;
    }
    if (this.phase() !== 'playing') return;

    if (LEFT.includes(key)) game.input.left = down;
    else if (RIGHT.includes(key)) game.input.right = down;
    else if (JUMP.includes(key)) {
      if (down && !event.repeat) game.pressJump();
      game.input.jump = down;
    } else if (OPEN.includes(key)) {
      if (down && !event.repeat) this.openProject();
    } else if ((key === 'p' || key === 'P') && down) {
      this.pause();
    } else {
      return;
    }
    // Arrow keys and Space would otherwise scroll the page.
    event.preventDefault();
  }

  protected hold(control: 'left' | 'right' | 'jump', down: boolean, event?: Event): void {
    event?.preventDefault();
    const game = this.game;
    if (!game || this.phase() !== 'playing') return;
    if (control === 'jump' && down) game.pressJump();
    game.input[control] = down;
  }

  protected onVisibility(): void {
    if (this.doc.hidden) this.pause();
  }
}
