import { ChangeDetectionStrategy, Component, afterNextRender, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { EXPERIENCE, PROFILE, PROJECTS } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { SeoService } from '../../shared/seo.service';
import { readSavedGame } from '../play/game-save';

/** /projects/:id: the full story behind one project card. */
@Component({
  selector: 'app-case-study',
  imports: [RouterLink, PageHeaderComponent, FooterComponent, IconComponent, RevealDirective],
  templateUrl: './case-study.component.html',
  styleUrl: './case-study.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudyComponent {
  /** From the route (withComponentInputBinding). */
  readonly id = input('');

  protected readonly resumeUrl = PROFILE.resumeUrl;
  protected readonly index = computed(() => PROJECTS.findIndex((p) => p.id === this.id()));
  protected readonly project = computed(() => PROJECTS[this.index()]);
  protected readonly job = computed(() => EXPERIENCE.find((j) => j.id === this.project()?.job));
  /** Skills and focus areas, without repeats. */
  protected readonly tech = computed(() => {
    const p = this.project();
    return p ? [...new Set([...p.uses, ...p.tags])] : [];
  });
  protected readonly prev = computed(() => PROJECTS[(this.index() - 1 + PROJECTS.length) % PROJECTS.length]);
  protected readonly next = computed(() => PROJECTS[(this.index() + 1) % PROJECTS.length]);
  /** A Career Quest game is saved for this visit, so the header offers to go back to it. */
  protected readonly gameSaved = signal(false);

  constructor() {
    // Checked after hydration: the prerendered page never knows about a saved game.
    afterNextRender(() => this.gameSaved.set(readSavedGame() !== null));
    const seo = inject(SeoService);
    effect(() => {
      const p = this.project();
      seo.setPage(
        p
          ? { path: `/projects/${p.id}`, title: p.name, description: `${p.category} · ${p.description}` }
          : { path: `/projects/${this.id()}`, title: 'Project not found', noindex: true },
      );
    });
  }
}
