import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROJECTS } from '../../data/portfolio';
import { CarouselDirective } from '../../shared/carousel.directive';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { SkillFocusService } from '../../shared/skill-focus.service';
import { TiltDirective } from '../../shared/tilt.directive';

const ALL = 'All';

@Component({
  selector: 'app-projects',
  imports: [RouterLink, CarouselDirective, IconComponent, RevealDirective, TiltDirective],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  protected readonly filters = [ALL, ...new Set(PROJECTS.map((p) => p.company))];
  protected readonly selected = signal(ALL);
  protected readonly focus = inject(SkillFocusService);

  protected readonly visible = computed(() => {
    const filter = this.selected();
    return filter === ALL ? PROJECTS : PROJECTS.filter((p) => p.company === filter);
  });

  protected count(filter: string): number {
    return filter === ALL ? PROJECTS.length : PROJECTS.filter((p) => p.company === filter).length;
  }
}
