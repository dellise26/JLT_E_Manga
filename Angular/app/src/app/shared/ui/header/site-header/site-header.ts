<<<<<<< HEAD
import { ViewportScroller } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, untracked } from '@angular/core';
=======
import { Component, OnInit, computed, inject, input } from '@angular/core';
>>>>>>> b6f275175c74026f9ad530b8cf2c1f56fafd79f6
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { AuthService } from '@security/service/auth.service';
import { TokenService } from '@shared/api/service/token.service';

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
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

<<<<<<< HEAD
  readonly routes = AppRoutes;
=======
  readonly showAccount = input<boolean>(true);
>>>>>>> b6f275175c74026f9ad530b8cf2c1f56fafd79f6
  readonly isLoggedIn = computed(() => !this.tokenService.token$().isEmpty);
  readonly displayName = computed(() => this.authService.currentUser$()?.prenom || 'Mon compte');
  readonly initial = computed(() => this.displayName().charAt(0).toUpperCase());

<<<<<<< HEAD
  constructor() {
    inject(ViewportScroller).setOffset(() => [0, this.host.nativeElement.offsetHeight + 12]);

    effect((onCleanup) => {
      if (!this.isLoggedIn() || untracked(this.authService.currentUser$)) return;

      const profile = this.authService.me().subscribe({ error: () => {} });
      onCleanup(() => profile.unsubscribe());
    });
=======
  ngOnInit(): void {
    // On récupère le prénom une seule fois, si on est connecté et qu'on ne l'a pas encore
    if (this.showAccount() && this.isLoggedIn() && !this.authService.currentUser$()) {
      this.authService.me().subscribe();
    }
>>>>>>> b6f275175c74026f9ad530b8cf2c1f56fafd79f6
  }
}
