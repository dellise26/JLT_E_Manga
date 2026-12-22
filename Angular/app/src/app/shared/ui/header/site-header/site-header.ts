import { ViewportScroller } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { AuthService } from '@security/service/auth.service';
import { TokenService } from '@shared/api/service/token.service';
import { PanierService } from '../../../../storefront/feature/panier/service/panier.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss'
})
export class SiteHeaderComponent {
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  private readonly panierService = inject(PanierService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly routes = AppRoutes;
  readonly isLoggedIn = computed(() => !this.tokenService.token$().isEmpty);
  readonly displayName = computed(() => this.authService.currentUser$()?.prenom || 'Mon compte');
  readonly initial = computed(() => this.displayName().charAt(0).toUpperCase());
  readonly panier = this.panierService.Detail$;

  constructor() {
    inject(ViewportScroller).setOffset(() => [0, this.host.nativeElement.offsetHeight + 12]);

    effect((onCleanup) => {
      if (!this.isLoggedIn() || untracked(this.authService.currentUser$)) return;

      const profile = this.authService.me().subscribe({ error: () => {} });
      onCleanup(() => profile.unsubscribe());
    });

    effect(() => {
      if (this.isLoggedIn()) {
        this.panierService.detail().subscribe();
      } else {
        this.panierService.clear();
      }
    });
  }
}
