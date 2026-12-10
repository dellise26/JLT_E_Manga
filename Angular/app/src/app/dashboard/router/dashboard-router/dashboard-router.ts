import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { SiteHeaderComponent } from '@shared/ui/header';
import { AuthService } from '@security/service';

@Component({
  selector: 'app-dashboard-router',
  standalone: true,
  imports: [RouterLink, RouterOutlet, SiteHeaderComponent],
  templateUrl: './dashboard-router.html',
  styleUrl: './dashboard-router.scss'
})
export class DashboardRouterComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  currentUser = this.authService.currentUser$;

  ngOnInit(): void {
    if (!this.currentUser()) {
      this.authService.me().subscribe();
    }
  }

  logout(): void {
    this.authService.logout().subscribe(() => this.router.navigate(['/']));
  }
}
