import { Routes } from '@angular/router';
import { DashboardGuard } from '../dashboard/dashboard.guard';
import { SecurityGuard } from '../security/security.guard';
import { AppNode } from '@shared/routes/enum';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('../storefront/home/home').then(m => m.HomeComponent),
    pathMatch: 'full' 
  },
  {
    path: AppNode.CATALOGUE,
    loadChildren: () => import('../storefront/feature/catalogue/catalogue.routes').then(r => r.catalogueRoutes),
  },
  {
    path: AppNode.A_PARAITRE,
    title: 'À paraître',
    data: { page: 'upcoming' },
    loadComponent: () => import('../storefront/information/information').then(m => m.StorefrontInformationComponent),
  },
  {
    path: AppNode.COFFRETS,
    title: 'Coffrets',
    data: { page: 'gifts' },
    loadComponent: () => import('../storefront/information/information').then(m => m.StorefrontInformationComponent),
  },
  {
    path: AppNode.CONTACT,
    title: 'Contact',
    data: { page: 'contact' },
    loadComponent: () => import('../storefront/information/information').then(m => m.StorefrontInformationComponent),
  },
  {
    path: AppNode.CGV,
    title: 'Conditions générales de vente',
    data: { page: 'terms' },
    loadComponent: () => import('../storefront/information/information').then(m => m.StorefrontInformationComponent),
  },
  {
    path: AppNode.PUBLIC,
    canActivate: [SecurityGuard(AppNode.REDIRECT_TO_AUTHENTICATED)],
    loadChildren: () =>
      import('../security/security.routes').then(r => r.securityRoutes)
  },
  {
    path: AppNode.AUTHENTICATED,
    canActivate: [DashboardGuard()],
    loadChildren: () =>
      import('../dashboard/dashboard.routes').then(r => r.dashboardRoutes)
  },
  { 
    path: AppNode.FALL_BACK, 
    loadComponent: () => 
      import('../shared/routes/global-fall-back-page/global-fall-back-page.component').then(c => c.GlobalFallBackPageComponent) 
  }
];