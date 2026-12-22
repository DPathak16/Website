import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { CommandPaletteService } from '../../shared/command-palette.service';
import { IconComponent } from '../../shared/icon.component';
import { SeoService } from '../../shared/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, PageHeaderComponent, FooterComponent, IconComponent],
  template: `
    <app-page-header />
    <main id="main" tabindex="-1" class="container wrap">
      <p class="code mono" aria-hidden="true">404</p>
      <h1>This page doesn’t exist.</h1>
      <p class="lead">The link may be old or mistyped. Here’s where you can go instead:</p>
      <div class="links">
        <a class="btn btn-primary" routerLink="/">
          <app-icon name="home" />
          Home
        </a>
        <a class="btn btn-ghost" routerLink="/" fragment="projects">
          <app-icon name="layout" />
          Projects
        </a>
        <a class="btn btn-ghost" routerLink="/play">
          <app-icon name="gamepad" />
          Play the career game
        </a>
      </div>
      <p class="hint">
        Or search everything with <button type="button" class="kbd-btn" (click)="palette.open()">⌘K / Ctrl K</button>
      </p>
    </main>
    <app-footer />
  `,
  styles: `
    .wrap {
      display: grid;
      justify-items: center;
      min-height: 70vh;
      align-content: center;
      padding-block: 4rem;
      text-align: center;
    }
    .code {
      font-size: clamp(4rem, 16vw, 7rem);
      font-weight: 500;
      line-height: 1;
      color: var(--accent);
    }
    h1 {
      margin-top: 1rem;
      font-family: var(--font-display);
      font-size: clamp(1.8rem, 5vw, 2.6rem);
      letter-spacing: -0.02em;
    }
    .lead {
      margin-top: 0.75rem;
      color: var(--text-muted);
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 2rem;
    }
    .hint {
      margin-top: 2rem;
      font-size: 0.9rem;
      color: var(--text-subtle);
    }
    .kbd-btn {
      padding: 0.15rem 0.5rem;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: var(--surface);
      color: var(--text);
      font: inherit;
      cursor: pointer;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {
  protected readonly palette = inject(CommandPaletteService);

  constructor() {
    inject(SeoService).setPage({ path: inject(Router).url.split(/[?#]/)[0], title: 'Page not found', noindex: true });
  }
}
