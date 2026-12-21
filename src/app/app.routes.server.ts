import { RenderMode, ServerRoute } from '@angular/ssr';
import { PROJECTS } from './data/portfolio';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'play', renderMode: RenderMode.Prerender },
  {
    path: 'projects/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => PROJECTS.map((project) => ({ id: project.id })),
  },
  // Unknown paths render the 404 page in the browser.
  { path: '**', renderMode: RenderMode.Client },
];
