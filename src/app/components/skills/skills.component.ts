import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PRACTICES, SKILL_GROUPS, SkillLevel } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

const LEVEL_LABELS: Record<SkillLevel, string> = {
  5: 'Expert',
  4: 'Advanced',
  3: 'Proficient',
};

@Component({
  selector: 'app-skills',
  imports: [IconComponent, RevealDirective],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillsComponent {
  protected readonly groups = SKILL_GROUPS;
  protected readonly practices = PRACTICES;
  protected readonly segments = [1, 2, 3, 4, 5];

  protected label(level: SkillLevel): string {
    return LEVEL_LABELS[level];
  }
}
