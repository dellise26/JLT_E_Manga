import { Routes } from '@angular/router';

export const aParaitreRoutes: Routes = [
  {
    path: '',
    title: 'À paraître',
    loadComponent: () => import('./page/a-paraitre-page/a-paraitre-page')
      .then(c => c.AParaitrePageComponent)
  }
];
