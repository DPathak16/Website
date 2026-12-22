import { DOCUMENT, isPlatformBrowser, PlatformLocation } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  inject,
} from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterOutlet, Scroll } from '@angular/router';
import { filter, take } from 'rxjs';
import { CommandPaletteComponent } from './components/command-palette/command-palette.component';
import { PageTransitions } from './shared/page-transitions.service';
import { SiteActions } from './shared/site-actions.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommandPaletteComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly actions = inject(SiteActions);
  private readonly injector = inject(Injector);
  private readonly transitions = inject(PageTransitions);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      // Record which page this HTML was prerendered for. If a host serves it for another URL
      // (an unknown path falls back to the home page), index.html hides it until the right page renders.
      this.doc.documentElement.setAttribute('data-path', inject(PlatformLocation).pathname);
      return;
    }

    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), take(1)).subscribe(() => {
      afterNextRender(() => this.doc.documentElement.classList.remove('route-pending'), {
        injector: this.injector,
      });
    });

    // Stop any smooth scroll that's still running (from a section link, say) while the old page is on
    // screen; otherwise it carries on after the new page renders and drags it away from the top.
    this.router.events.pipe(filter((e) => e instanceof NavigationStart)).subscribe(() => {
      window.scrollTo({ left: window.scrollX, top: window.scrollY, behavior: 'instant' });
    });

    this.router.events.pipe(filter((e): e is Scroll => e instanceof Scroll)).subscribe((e) => {
      // On the first load the browser has already put the page where it belongs.
      if (e.routerEvent.id === 1) return;
      if (e.position) {
        window.scrollTo({ left: 0, top: e.position[1], behavior: 'instant' });
      } else if (e.anchor) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        this.actions.scrollTo(e.anchor, false, true);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      this.transitions.settle();
    });
  }

  /** Works on every page: a plain #main link would resolve against <base href="/"> and leave the page. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.doc.getElementById('main')?.focus();
  }
}
