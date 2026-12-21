import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { EXPERIENCE } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { SkillFocusService } from '../../shared/skill-focus.service';

@Component({
  selector: 'app-experience',
  imports: [IconComponent, RevealDirective],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceComponent {
  protected readonly jobs = EXPERIENCE;
  protected readonly focus = inject(SkillFocusService);
}
