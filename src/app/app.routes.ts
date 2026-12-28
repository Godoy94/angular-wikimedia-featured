import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Destaques do dia — Wikipédia em Destaque',
    loadComponent: () =>
      import('./pages/featured-page/featured-page').then((m) => m.FeaturedPageComponent),
  },
  {
    path: 'neste-dia',
    title: 'Neste dia — Wikipédia em Destaque',
    loadComponent: () =>
      import('./pages/on-this-day-page/on-this-day-page').then((m) => m.OnThisDayPageComponent),
  },
  { path: '**', redirectTo: '' },
];
