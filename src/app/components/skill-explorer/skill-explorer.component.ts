import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { IconComponent } from '../../shared/icon.component';
import { SiteActions } from '../../shared/site-actions.service';
import { SkillFocusService } from '../../shared/skill-focus.service';

const LEVEL_LABEL: Record<number, string> = { 5: 'Expert', 4: 'Advanced', 3: 'Proficient' };

/** Shows where the selected skill was used, with links that jump to the matching cards. */
@Component({
  selector: 'app-skill-explorer',
  imports: [IconComponent],
  templateUrl: './skill-explorer.component.html',
  styleUrl: './skill-explorer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillExplorerComponent {
  protected readonly focus = inject(SkillFocusService);
  private readonly actions = inject(SiteActions);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  /** The floating pill only shows once the results panel has scrolled out of view. */
  protected readonly panelInView = signal(true);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new IntersectionObserver(([entry]) => this.panelInView.set(entry.isIntersecting), {
        threshold: 0.1,
      });
      observer.observe(this.panel().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected level(value: number): string {
    return LEVEL_LABEL[value];
  }

  protected plural(count: number, word: string): string {
    return `${count} ${word}${count === 1 ? '' : 's'}`;
  }

  protected jump(id: string): void {
    if (!this.actions.scrollTo(id, true)) {
      // The card can be hidden by the projects filter; fall back to its section.
      this.actions.scrollTo(id.startsWith('project-') ? 'projects' : 'experience');
    }
  }

  protected backToExplorer(): void {
    this.actions.scrollTo('skill-explorer');
  }
}
