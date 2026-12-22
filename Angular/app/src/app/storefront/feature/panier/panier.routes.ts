import { Routes } from '@angular/router';

export const panierRoutes: Routes = [
  {
    path: '',
    title: 'Mon panier',
    loadComponent: () => import('./page/panier-page/panier-page')
      .then(c => c.PanierPageComponent)
  }
];
