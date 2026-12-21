import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SITE } from '../data/portfolio';

export interface PageMeta {
  /** Path of the page, such as /projects/ems. */
  path: string;
  /** Page title; the site name is added after it. Omit for the home page's title. */
  title?: string;
  description?: string;
  /** Keep the page out of search results (the 404 page). */
  noindex?: boolean;
}

/**
 * Sets the title, description, canonical URL and link-preview tags for each page. Runs during
 * prerendering, so every page's HTML ships with the right tags for search engines and link previews.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  setPage({ path, title, description, noindex }: PageMeta): void {
    const fullTitle = title ? `${title} · ${SITE.name}` : SITE.title;
    const text = description ?? SITE.description;
    const url = SITE.url + (path === '/' ? '/' : path);

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: text });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: text });
    this.meta.updateTag({ property: 'og:type', content: path === '/' ? 'website' : 'article' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: text });

    if (noindex) {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
    } else {
      this.meta.removeTag('name="robots"');
    }

    let canonical = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.rel = 'canonical';
      this.doc.head.appendChild(canonical);
    }
    canonical.href = url;
  }
}
