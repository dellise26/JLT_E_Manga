import { Component, OnInit, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TokenService } from '@shared/api/service/token.service';
import { AuthService } from '@security/service/auth.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss'
})
export class SiteHeaderComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);

  readonly showAccount = input<boolean>(true);
  readonly isLoggedIn = computed(() => !this.tokenService.token$().isEmpty);
  readonly displayName = computed(() => this.authService.currentUser$()?.prenom || 'Mon compte');
  readonly initial = computed(() => this.authService.currentUser$()?.prenom?.charAt(0).toUpperCase() || '★');

  ngOnInit(): void {
    // On récupère le prénom une seule fois, si on est connecté et qu'on ne l'a pas encore
    if (this.showAccount() && this.isLoggedIn() && !this.authService.currentUser$()) {
      this.authService.me().subscribe();
    }
  }
}
