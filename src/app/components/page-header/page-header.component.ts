import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommandPaletteService } from '../../shared/command-palette.service';
import { IconComponent } from '../../shared/icon.component';
import { ThemeService } from '../../shared/theme.service';

/** The slim header for pages other than home: back to the site, search, theme. */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink, IconComponent],
  template: `
    <header class="bar">
      <div class="container inner">
        <a routerLink="/" class="brand" aria-label="Daksh Pathak, home">
          <span class="brand-mark" aria-hidden="true">DP</span>
          <span class="brand-name">Daksh Pathak</span>
        </a>
        <div class="actions">
          <a
            class="btn btn-sm back"
            [class.btn-ghost]="!backHighlight()"
            [class.btn-primary]="backHighlight()"
            [routerLink]="backPath()"
            [fragment]="backTo()"
          >
            <app-icon [name]="backHighlight() ? 'gamepad' : 'arrow-left'" />
            <span [class.long]="backShort()">{{ backLabel() }}</span>
            @if (backShort()) {
              <span class="short" aria-hidden="true">{{ backShort() }}</span>
            }
          </a>
          <button type="button" class="icon-btn" (click)="palette.open()" aria-label="Open command menu">
            <app-icon name="search" />
          </button>
          <button
            type="button"
            class="icon-btn theme-toggle"
            (click)="theme.toggle()"
            [attr.aria-label]="theme.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          >
            <app-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'" />
          </button>
        </div>
      </div>
    </header>
  `,
  styles: `
    .bar {
      position: sticky;
      top: 0;
      z-index: 50;
      padding-top: env(safe-area-inset-top, 0px);
      border-bottom: 1px solid var(--border);
      background: color-mix(in srgb, var(--bg) 82%, transparent);
      backdrop-filter: saturate(160%) blur(14px);
      -webkit-backdrop-filter: saturate(160%) blur(14px);
    }
    .inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      height: 4rem;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      font-family: var(--font-display);
      font-weight: 600;
      white-space: nowrap;
    }
    .brand-mark {
      display: grid;
      place-items: center;
      width: 2.1rem;
      height: 2.1rem;
      border-radius: 10px;
      background: var(--fill);
      color: var(--fill-ink);
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: -0.04em;
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .short {
      display: none;
    }
    @media (max-width: 480px) {
      .brand-name {
        display: none;
      }
    }
    @media (max-width: 370px) {
      .long {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .short {
        display: inline;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  /** Page the back link returns to. */
  readonly backPath = input('/');
  /** Section of that page to return to. */
  readonly backTo = input<string | undefined>(undefined);
  readonly backLabel = input('Home');
  /** A shorter label for narrow phones; the full one stays for screen readers. */
  readonly backShort = input<string | undefined>(undefined);
  /** Shows the back link as a filled button with a game icon, for returning to a game in progress. */
  readonly backHighlight = input(false);

  protected readonly palette = inject(CommandPaletteService);
  protected readonly theme = inject(ThemeService);
}
