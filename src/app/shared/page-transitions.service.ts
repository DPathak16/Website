import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import type { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';
import { slideOffset } from './carousel.directive';

/**
 * Animates moving between pages with the browser's View Transitions API: pages cross-fade, and a project
 * card grows into its case study (and shrinks back). The styles are in styles.css under "Page transitions".
 *
 * The router starts each transition and calls `begin` while the old page is still showing. AppComponent calls
 * `settle` once the new page is rendered and scrolled, just before the browser captures it. Browsers without
 * the API simply change page, and people who prefer reduced motion never see the animation.
 */
@Injectable({ providedIn: 'root' })
export class PageTransitions {
  private readonly doc = inject(DOCUMENT);
  private readonly root = this.doc.documentElement;

  private current?: ViewTransitionInfo['transition'];
  /** The project being opened or left, when only one of the two pages is a case study. */
  private project: { id: string; opening: boolean } | null = null;
  private morphing = false;
  private named: HTMLElement[] = [];
  /** The browser already animated this move itself, as Safari does for a swipe back. */
  private browserAnimated = false;

  constructor() {
    this.doc.defaultView?.addEventListener('popstate', (event) => {
      this.browserAnimated = event.hasUAVisualTransition === true;
    });
  }

  begin({ transition, from, to }: ViewTransitionInfo): void {
    // Skipped or interrupted transitions reject this promise; the page still changes as normal.
    transition.ready.catch(() => {});

    const fromId = projectId(from);
    const toId = projectId(to);
    this.current = transition;
    this.clearNames();
    this.morphing = false;
    this.project =
      toId && !fromId ? { id: toId, opening: true } : fromId && !toId ? { id: fromId, opening: false } : null;

    const skip = this.browserAnimated || matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.browserAnimated = false;
    if (skip) {
      transition.skipTransition();
      return;
    }

    this.root.classList.add('page-transition');
    this.root.classList.toggle('opening-project', !!this.project?.opening);
    if (this.project) {
      const box = this.project.opening ? this.card(this.project.id) : this.intro();
      this.morphing = this.name(box);
    }

    const done = () => {
      if (this.current !== transition) return;
      this.root.classList.remove('page-transition', 'opening-project');
      this.clearNames();
    };
    transition.finished.then(done, done);
  }

  settle(): void {
    // Going back from a case study on a phone: bring its card into view in the swipeable row.
    const card = this.project && !this.project.opening ? this.card(this.project.id) : null;
    const track = card?.closest<HTMLElement>('[data-carousel]');
    if (card && track && track.scrollWidth > track.clientWidth) {
      track.scrollTo({ left: slideOffset(track, card), behavior: 'instant' });
    }

    // Whatever is on screen now was part of a page the visitor has seen: show it without fading it in again.
    const height = window.innerHeight;
    for (const el of this.doc.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)')) {
      const { top, bottom } = el.getBoundingClientRect();
      if (top < height && bottom > 0) el.classList.remove('reveal');
    }

    if (this.morphing && this.project) this.name(this.project.opening ? this.intro() : card);
    this.project = null;
    this.morphing = false;
  }

  private card(id: string): HTMLElement | null {
    return this.doc.getElementById(`project-${id}`);
  }

  private intro(): HTMLElement | null {
    return this.doc.querySelector<HTMLElement>('app-case-study .intro');
  }

  /** Marks a card or case study heading as the thing that morphs, if it's on screen. */
  private name(box: HTMLElement | null): boolean {
    const title = box?.querySelector<HTMLElement>('h1, h3');
    if (!box || !title) return false;
    const { top, bottom, left, right } = box.getBoundingClientRect();
    if (bottom <= 0 || top >= window.innerHeight || right <= 0 || left >= window.innerWidth) return false;
    box.style.setProperty('view-transition-name', 'project-box');
    title.style.setProperty('view-transition-name', 'project-title');
    // Shrink-wrapped, so the two titles have the same shape and scale into each other cleanly.
    title.style.width = 'fit-content';
    this.named.push(box, title);
    return true;
  }

  private clearNames(): void {
    for (const el of this.named) {
      el.style.removeProperty('view-transition-name');
      if (/^H\d$/.test(el.tagName)) el.style.removeProperty('width');
    }
    this.named = [];
  }
}

/** The project a route shows, or null if it isn't a case study. */
function projectId(root: ActivatedRouteSnapshot): string | null {
  let route = root;
  while (route.firstChild) route = route.firstChild;
  return route.routeConfig?.path === 'projects/:id' ? (route.params['id'] as string) : null;
}
