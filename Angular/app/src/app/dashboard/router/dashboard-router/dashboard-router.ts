import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '@security/service';
import { AppRoutes } from '@shared/routes/enum';

@Component({
  selector: 'app-dashboard-router',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: './dashboard-router.html',
  styleUrl: './dashboard-router.scss'
})
export class DashboardRouterComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly routes = AppRoutes;

  ngOnInit(): void {
    if (!this.authService.currentUser$()) {
      this.authService.me().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    }
  }

  logout(): void {
    this.authService.logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.router.navigate(['/']));
  }
}
