import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AboutComponent } from '../../components/about/about.component';
import { ContactComponent } from '../../components/contact/contact.component';
import { EducationComponent } from '../../components/education/education.component';
import { ExperienceComponent } from '../../components/experience/experience.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { PlayTeaserComponent } from '../../components/play-teaser/play-teaser.component';
import { ProjectsComponent } from '../../components/projects/projects.component';
import { ServicesComponent } from '../../components/services/services.component';
import { SkillsComponent } from '../../components/skills/skills.component';
import { SeoService } from '../../shared/seo.service';

/** The one-page portfolio: every section, in reading order. */
@Component({
  selector: 'app-home',
  imports: [
    NavbarComponent,
    HeroComponent,
    AboutComponent,
    ServicesComponent,
    SkillsComponent,
    ExperienceComponent,
    ProjectsComponent,
    PlayTeaserComponent,
    EducationComponent,
    ContactComponent,
    FooterComponent,
  ],
  template: `
    <app-navbar />

    <main id="main" tabindex="-1">
      <app-hero />
      <app-about />
      <app-services />
      <app-skills />
      <app-experience />
      <app-projects />
      <app-play-teaser />
      <app-education />
      <app-contact />
    </main>

    <app-footer />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  constructor() {
    inject(SeoService).setPage({ path: '/' });
  }
}
