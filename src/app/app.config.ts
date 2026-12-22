import { ApplicationConfig, inject, provideZoneChangeDetection } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { PageTransitions } from './shared/page-transitions.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Scrolling between pages is handled by AppComponent, so it can reuse the site's own
    // section scrolling (nav offset, swipeable rows) and skip the first page load.
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'disabled', anchorScrolling: 'disabled' }),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: (info) => inject(PageTransitions).begin(info),
      }),
    ),
    provideClientHydration(withEventReplay()),
  ],
};
