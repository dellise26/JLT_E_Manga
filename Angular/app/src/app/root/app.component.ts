import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { TranslateService } from '@ngx-translate/core';
import { Language } from '@shared/core/enum';
import { SiteHeaderComponent } from '@shared/ui/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet, SiteHeaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  readonly routes = AppRoutes;
  private readonly translate = inject(TranslateService);

  ngOnInit(): void {
    this.translate.setFallbackLang(Language.FR);
    this.translate.use(Language.FR);
  }
}
