import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { EXPERIENCE, NAV_LINKS, PROFILE, PROJECTS, SKILL_GROUPS, SOCIAL_LINKS } from '../../data/portfolio';
import { SiteActions } from '../../shared/site-actions.service';

type Tone = 'muted' | 'accent' | 'success' | 'error' | 'strong';

interface Segment {
  text: string;
  tone?: Tone;
  href?: string;
}

interface Line {
  /** Echo of a command the visitor typed. */
  command?: string;
  segments: Segment[];
}

interface Command {
  name: string;
  args?: string;
  help: string;
  hidden?: boolean;
  run: (args: string[]) => Line[];
}

const SECTIONS = ['top', 'about', 'services', ...NAV_LINKS.map((l) => l.id).filter((id) => id !== 'about')];
const LEVEL_LABEL: Record<number, string> = { 5: 'Expert', 4: 'Advanced', 3: 'Proficient' };

const seg = (text: string, tone?: Tone): Segment => ({ text, tone });
const line = (...segments: Segment[]): Line => ({ segments });
const text = (value: string, tone?: Tone): Line => line(seg(value, tone));
const blank = (): Line => line(seg(''));
const dots = (level: number) => '●'.repeat(level) + '○'.repeat(5 - level);

/** A small interactive terminal: visitors explore the portfolio by typing commands. */
@Component({
  selector: 'app-terminal',
  templateUrl: './terminal.component.html',
  styleUrl: './terminal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerminalComponent {
  private readonly actions = inject(SiteActions);
  private readonly injector = inject(Injector);
  private readonly screen = viewChild.required<ElementRef<HTMLElement>>('screen');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly quickCommands = ['help', 'about', 'skills', 'projects', 'contact'];
  protected readonly lines = signal<Line[]>([
    line(seg('Welcome! ', 'strong'), seg(`I’m ${PROFILE.name.split(' ')[0]}, a ${PROFILE.role.toLowerCase()}.`)),
    line(seg('Type '), seg('help', 'accent'), seg(' to look around, or tap a command below.', 'muted')),
  ]);

  private history: string[] = [];
  private historyIndex = 0;

  private readonly commands: Command[] = [
    { name: 'help', help: 'List available commands', run: () => this.help() },
    { name: 'about', help: 'Who I am', run: () => this.about() },
    { name: 'whoami', help: '', hidden: true, run: () => this.about() },
    { name: 'skills', help: 'My strongest skills', run: () => this.skills() },
    { name: 'experience', help: 'Where I’ve worked', run: () => this.experience() },
    { name: 'projects', help: 'Things I’ve built', run: () => this.projects() },
    { name: 'contact', help: 'How to reach me (copies my email)', run: () => this.contact() },
    { name: 'hire', help: '', hidden: true, run: () => this.contact() },
    { name: 'resume', help: 'Open my résumé (PDF)', run: () => this.resume() },
    { name: 'open', args: '<project>', help: 'Read a project’s case study', run: (args) => this.open(args.join(' ')) },
    { name: 'play', help: 'Play my career as a game', run: () => this.play() },
    { name: 'goto', args: '<section>', help: 'Scroll to a section', run: (args) => this.goto(args[0]) },
    { name: 'ls', help: '', hidden: true, run: () => this.goto(undefined) },
    { name: 'theme', args: '[dark|light]', help: 'Switch the color theme', run: (args) => this.theme(args[0]) },
    { name: 'clear', help: 'Clear the screen', run: () => [] },
    {
      name: 'sudo',
      help: '',
      hidden: true,
      run: () => [line(seg('Nice try 😄 ', 'strong'), seg('No root needed here. Try '), seg('contact', 'accent'), seg('.'))],
    },
  ];

  protected focusInput(): void {
    if (window.getSelection()?.toString()) return; // let visitors select and copy output
    this.input().nativeElement.focus({ preventScroll: true });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.execute(this.input().nativeElement.value);
  }

  execute(raw: string): void {
    const input = raw.trim();
    this.setDraft('');
    if (!input) return;

    this.history.push(input);
    this.historyIndex = this.history.length;

    const [name, ...args] = input.split(/\s+/);
    const command = this.commands.find((c) => c.name === name.toLowerCase());

    if (command?.name === 'clear') {
      this.lines.set([]);
      return;
    }

    const output = command
      ? command.run(args)
      : [line(seg(`command not found: ${name}. `, 'error'), seg('Type '), seg('help', 'accent'), seg(' for a list.'))];

    this.print([{ command: input, segments: [] }, ...output]);
  }

  private print(output: Line[]): void {
    this.lines.update((lines) => [...lines, ...output]);
    // Scroll once Angular has rendered the new lines, so the newest output is always in view.
    afterNextRender(
      () => {
        const screen = this.screen().nativeElement;
        screen.scrollTop = screen.scrollHeight;
      },
      { injector: this.injector },
    );
  }

  protected runQuick(command: string): void {
    this.execute(command);
    // Refocus for keyboard users, but not on touch screens, where it would pop up the keyboard.
    if (matchMedia('(hover: hover)').matches) this.focusInput();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (!this.history.length) return;
      event.preventDefault();
      const step = event.key === 'ArrowUp' ? -1 : 1;
      this.historyIndex = Math.min(this.history.length, Math.max(0, this.historyIndex + step));
      this.setDraft(this.history[this.historyIndex] ?? '');
    } else if (event.key === 'Tab') {
      const completed = this.complete(this.input().nativeElement.value);
      if (completed !== null) {
        event.preventDefault();
        this.setDraft(completed);
      }
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      this.lines.set([]);
    }
  }

  /**
   * The input is deliberately uncontrolled (no [value] binding): typing and clearing can happen
   * within one change-detection pass, which a binding would miss and leave stale text behind.
   */
  private setDraft(value: string): void {
    const el = this.input().nativeElement;
    el.value = value;
    el.setSelectionRange(value.length, value.length);
  }

  /** Tab completion for command names and for goto/theme arguments. */
  private complete(value: string): string | null {
    const [name, arg, ...rest] = value.trimStart().split(/\s+/);
    if (!name || rest.length) return null;

    if (arg === undefined) {
      const matches = this.commands.filter((c) => !c.hidden && c.name.startsWith(name.toLowerCase()));
      return matches.length === 1 ? `${matches[0].name} ` : null;
    }

    const options =
      name === 'goto' ? SECTIONS : name === 'theme' ? ['dark', 'light'] : name === 'open' ? PROJECTS.map((p) => p.id) : [];
    const matches = options.filter((o) => o.startsWith(arg.toLowerCase()));
    return matches.length === 1 ? `${name} ${matches[0]}` : null;
  }

  // ---- Commands -----------------------------------------------------------

  private help(): Line[] {
    const visible = this.commands.filter((c) => !c.hidden);
    const width = Math.max(...visible.map((c) => `${c.name} ${c.args ?? ''}`.trim().length)) + 3;
    return [
      ...visible.map((c) => line(seg(`${c.name} ${c.args ?? ''}`.trim().padEnd(width), 'accent'), seg(c.help, 'muted'))),
      text('Tip: ↑/↓ for history, Tab to autocomplete.', 'muted'),
    ];
  }

  private about(): Line[] {
    return [
      line(seg(PROFILE.name, 'strong'), seg(` · ${PROFILE.role}`)),
      text(PROFILE.tagline, 'muted'),
      line(seg('📍 '), seg(PROFILE.location)),
    ];
  }

  private skills(): Line[] {
    const top = SKILL_GROUPS.flatMap((g) => g.skills).filter((s) => s.level >= 4);
    const width = Math.max(...top.map((s) => s.name.length)) + 2;
    return [
      ...top.map((s) => line(seg(s.name.padEnd(width)), seg(dots(s.level), 'accent'), seg(`  ${LEVEL_LABEL[s.level]}`, 'muted'))),
      line(seg('Full list: '), seg('goto skills', 'accent')),
    ];
  }

  private experience(): Line[] {
    return EXPERIENCE.flatMap((job) => [
      line(seg(job.role, 'strong'), seg(` @ ${job.company}`, 'accent')),
      text(`  ${job.period} · ${job.location}`, 'muted'),
    ]);
  }

  private projects(): Line[] {
    return [
      ...PROJECTS.map((p) => line(seg('▸ '), seg(p.name, 'strong'), seg(` · ${p.id}`, 'accent'))),
      line(seg('Case study: '), seg('open <project>', 'accent'), seg(`  e.g. open ${PROJECTS[0].id}`, 'muted')),
    ];
  }

  private contact(): Line[] {
    void this.actions.copyEmail().then((copied) => {
      if (copied) this.print([text('Email copied to your clipboard.', 'success')]);
    });
    return [
      line(seg('✉  '), { text: PROFILE.email, href: `mailto:${PROFILE.email}` }),
      ...SOCIAL_LINKS.filter((l) => l.icon !== 'mail').map((l) => line(seg(`↗  ${l.label}: `), { text: l.url.replace(/^https:\/\//, ''), href: l.url })),
    ];
  }

  private resume(): Line[] {
    this.actions.openResume();
    return [line(seg('Opening résumé… ', 'success'), { text: PROFILE.resumeUrl.split('/').pop() ?? 'résumé.pdf', href: PROFILE.resumeUrl })];
  }

  private goto(target: string | undefined): Line[] {
    if (!target) {
      return [line(seg('Sections: ', 'muted'), seg(SECTIONS.join('  '), 'accent')), line(seg('Usage: '), seg('goto <section>', 'accent'))];
    }
    const id = SECTIONS.find((s) => s === target.toLowerCase());
    if (!id || !this.actions.scrollTo(id)) {
      return [line(seg(`No section called "${target}". `, 'error'), seg('Try: '), seg(SECTIONS.join(', '), 'accent'))];
    }
    return [text(`→ ${id}`, 'success')];
  }

  private open(query: string): Line[] {
    const q = query.trim().toLowerCase();
    const project = q ? PROJECTS.find((p) => p.id === q || p.name.toLowerCase().startsWith(q)) : undefined;
    if (!project) {
      return [line(seg(q ? `No project called "${query}". ` : 'Usage: open <project>. ', 'error'), seg('Ids: '), seg(PROJECTS.map((p) => p.id).join('  '), 'accent'))];
    }
    setTimeout(() => this.actions.openProject(project.id), 350);
    return [text(`Opening the ${project.name} case study…`, 'success')];
  }

  private play(): Line[] {
    setTimeout(() => this.actions.play(), 350);
    return [text('Loading the game… use ← → to move and ↑ or Space to jump.', 'success')];
  }

  private theme(choice: string | undefined): Line[] {
    if (choice === 'dark' || choice === 'light') {
      this.actions.setTheme(choice);
    } else if (choice) {
      return [line(seg(`Unknown theme "${choice}". `, 'error'), seg('Use dark or light.'))];
    } else {
      this.actions.toggleTheme();
    }
    const now = document.documentElement.getAttribute('data-theme') ?? 'dark';
    return [text(`Theme set to ${now}.`, 'success')];
  }
}
