import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { EXPERIENCE, Experience } from '../../data/portfolio';
import { CarouselDirective } from '../../shared/carousel.directive';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { SkillFocusService } from '../../shared/skill-focus.service';
import { TimelineProgressDirective } from '../../shared/timeline-progress.directive';

@Component({
  selector: 'app-experience',
  imports: [CarouselDirective, IconComponent, RevealDirective, TimelineProgressDirective],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceComponent {
  protected readonly jobs = EXPERIENCE;
  protected readonly focus = inject(SkillFocusService);

  /** Jobs whose full details are open. On phones each job shows only its first points until opened. */
  protected readonly expanded = signal<ReadonlySet<string>>(new Set());
  protected readonly preview = 2;

  protected toggle(id: string): void {
    this.expanded.update((open) => {
      const next = new Set(open);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  protected moreLabel(job: Experience): string {
    if (this.expanded().has(job.id)) return 'Show less';
    const hidden = job.points.length - this.preview;
    return hidden > 0 ? `Show ${hidden} more` : 'Show more';
  }
}
