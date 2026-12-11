import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-dashboard-router',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './dashboard-router.html',
  styleUrl: './dashboard-router.scss'
})
export class DashboardRouterComponent {}
