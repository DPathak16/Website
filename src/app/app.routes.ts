import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'projects/:id',
    loadComponent: () => import('./pages/case-study/case-study.component').then((m) => m.CaseStudyComponent),
  },
  {
    path: 'play',
    loadComponent: () => import('./pages/play/play.component').then((m) => m.PlayComponent),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
