import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@security/service';

@Component({
  selector: 'app-dashboard-home-page',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './dashboard-home-page.html',
  styleUrl: './dashboard-home-page.scss'
})
export class DashboardHomePageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.authService.currentUser$;

  logout(): void {
    this.authService.logout().subscribe(() => this.router.navigate(['/']));
  }
}
