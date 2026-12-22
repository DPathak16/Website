import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { PRACTICES, SKILL_GROUPS, SkillLevel } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { SkillFocusService } from '../../shared/skill-focus.service';
import { SkillExplorerComponent } from '../skill-explorer/skill-explorer.component';

const LEVEL_LABELS: Record<SkillLevel, string> = {
  5: 'Expert',
  4: 'Advanced',
  3: 'Proficient',
};

@Component({
  selector: 'app-skills',
  imports: [IconComponent, RevealDirective, NgTemplateOutlet, SkillExplorerComponent],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillsComponent {
  protected readonly focus = inject(SkillFocusService);
  protected readonly groups = SKILL_GROUPS;
  protected readonly practices = PRACTICES;
  protected readonly segments = [1, 2, 3, 4, 5];

  /** On phones the groups become tabs, so only one shows at a time. */
  protected readonly tab = signal(SKILL_GROUPS[0].id);
  protected readonly tabLabels: Partial<Record<string, string>> = {
    frontend: 'Frontend',
    integration: 'APIs & Testing',
    tools: 'Tools',
  };

  protected label(level: SkillLevel): string {
    return LEVEL_LABELS[level];
  }

  protected explore(name: string): void {
    this.focus.toggle(name);
    if (this.focus.selected()) {
      // Bring the results panel into view once it has rendered.
      setTimeout(() => document.getElementById('skill-explorer')?.scrollIntoView({ block: 'nearest' }));
    }
  }
}
