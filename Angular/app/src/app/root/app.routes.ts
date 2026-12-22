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
    path: AppNode.PANIER,
    canActivate: [DashboardGuard(AppNode.PUBLIC)],
    loadChildren: () => import('../storefront/feature/panier/panier.routes').then(r => r.panierRoutes),
  },
  {
    path: AppNode.A_PARAITRE,
    loadChildren: () => import('../storefront/feature/a-paraitre/a-paraitre.routes').then(r => r.aParaitreRoutes),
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
    data: { page: 'cgv' },
    loadComponent: () => import('../storefront/feature/legal/page/legal-page/legal-page').then(c => c.LegalPageComponent),
  },
  {
    path: AppNode.CONFIDENTIALITE,
    title: 'Politique de confidentialité',
    data: { page: 'confidentialite' },
    loadComponent: () => import('../storefront/feature/legal/page/legal-page/legal-page').then(c => c.LegalPageComponent),
  },
  {
    path: AppNode.MENTIONS_LEGALES,
    title: 'Mentions légales',
    data: { page: 'mentions-legales' },
    loadComponent: () => import('../storefront/feature/legal/page/legal-page/legal-page').then(c => c.LegalPageComponent),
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