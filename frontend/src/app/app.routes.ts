import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.HomeComponent),
    title: 'Apna designer | Bespoke Interior Design Studio in Mumbai',
  },
  {
    path: 'about',
    loadComponent: () => import('./features/about/about').then((m) => m.AboutComponent),
    title: 'About Our Mumbai Studio | Apna designer',
  },
  {
    path: 'services',
    loadComponent: () => import('./features/services/services').then((m) => m.ServicesComponent),
    title: 'Interior Design Services in Mumbai | Apna designer',
  },
  {
    path: 'portfolio',
    loadComponent: () => import('./features/portfolio/portfolio').then((m) => m.PortfolioComponent),
    title: 'Interior Design Portfolio | Apna designer Mumbai',
  },
  {
    path: 'portfolio/:slug',
    loadComponent: () =>
      import('./features/project-detail/project-detail').then((m) => m.ProjectDetailComponent),
    title: 'Project Case Study | Apna designer Mumbai',
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/contact/contact').then((m) => m.ContactComponent),
    title: 'Book an Interior Consultation | Apna designer Mumbai',
  },
  {
    path: '404',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFoundComponent),
    title: 'Page Not Found | Apna designer',
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFoundComponent),
    title: 'Page Not Found | Apna designer',
  },
];
