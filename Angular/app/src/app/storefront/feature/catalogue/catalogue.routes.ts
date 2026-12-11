import { Routes } from '@angular/router';

export const catalogueRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Catalogue',
    loadComponent: () => import('./page/catalogue-list-page/catalogue-list-page')
      .then(c => c.CatalogueListPageComponent),
  },
  {
    path: ':id',
    title: 'Fiche produit',
    loadComponent: () => import('./page/catalogue-detail-page/catalogue-detail-page')
      .then(c => c.CatalogueDetailPageComponent),
  },
];
