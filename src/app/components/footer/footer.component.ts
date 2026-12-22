import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-footer',
  imports: [IconComponent],
  template: `
    <footer>
      <div class="container inner">
        <p>© {{ year }} {{ name }}. Designed and built with Angular.</p>
        <a href="#top" class="top" (click)="toTop($event)">
          Back to top
          <app-icon name="arrow-up" />
        </a>
      </div>
    </footer>
  `,
  styles: `
    footer {
      border-top: 1px solid var(--border);
    }

    .inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-block: 2rem 2.5rem;
      font-size: 0.875rem;
      color: var(--text-subtle);
    }

    .top {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-weight: 500;
      color: var(--text-muted);
      transition: color 0.2s ease;
    }

    .top:hover {
      color: var(--accent);
    }

    .icon {
      --icon-size: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();
  protected readonly name = PROFILE.name;

  protected toTop(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
