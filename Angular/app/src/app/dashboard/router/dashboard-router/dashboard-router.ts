import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '@security/service';

@Component({
  selector: 'app-dashboard-router',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './dashboard-router.html',
  styleUrl: './dashboard-router.scss'
})
export class DashboardRouterComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  logout(): void {
    this.authService.logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.router.navigate(['/']));
  }
}
