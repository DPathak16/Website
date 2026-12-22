import { Injectable, computed, signal } from '@angular/core';
import { EXPERIENCE, Experience, PROJECTS, Project, SKILL_GROUPS, Skill } from '../data/portfolio';

export interface SkillUsage {
  skill: Skill;
  roles: Experience[];
  projects: Project[];
}

const ALL_SKILLS = SKILL_GROUPS.flatMap((group) => group.skills);

/**
 * The skill explorer's state: which skill is selected, and where it was used.
 * Experience and Projects read it to highlight matching cards.
 */
@Injectable({ providedIn: 'root' })
export class SkillFocusService {
  readonly selected = signal<string | null>(null);

  readonly usage = computed<SkillUsage | null>(() => {
    const name = this.selected();
    const skill = ALL_SKILLS.find((s) => s.name === name);
    return skill ? usageOf(skill) : null;
  });

  /** Skills that appear in at least one role or project, i.e. the ones worth exploring. */
  readonly explorable: SkillUsage[] = ALL_SKILLS.map(usageOf).filter(
    (u) => u.roles.length + u.projects.length > 0,
  );

  count(name: string): number {
    const usage = this.explorable.find((u) => u.skill.name === name);
    return usage ? usage.roles.length + usage.projects.length : 0;
  }

  toggle(name: string): void {
    this.selected.update((current) => (current === name ? null : name));
  }

  select(name: string): void {
    this.selected.set(name);
  }

  clear(): void {
    this.selected.set(null);
  }

  /** True when a skill is selected and the given item doesn't use it. */
  dims(uses: string[]): boolean {
    const name = this.selected();
    return name !== null && !uses.includes(name);
  }

  /** True when a skill is selected and the given item uses it. */
  matches(uses: string[]): boolean {
    const name = this.selected();
    return name !== null && uses.includes(name);
  }
}

function usageOf(skill: Skill): SkillUsage {
  return {
    skill,
    roles: EXPERIENCE.filter((job) => job.uses.includes(skill.name)),
    projects: PROJECTS.filter((project) => project.uses.includes(skill.name)),
  };
}
