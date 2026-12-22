import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { CatalogueService } from '../../../catalogue/service/catalogue.service';
import { Article } from '../../../catalogue/model/types';

@Component({
  selector: 'app-a-paraitre-page',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './a-paraitre-page.html',
  styleUrl: './a-paraitre-page.scss',
})
export class AParaitrePageComponent implements OnInit {
  private readonly catalogueService = inject(CatalogueService);
  routes = AppRoutes;
  type = signal('');
  mois = computed(() => {
    const groupes: { titre: string; articles: Article[] }[] = [];
    for (const article of this.catalogueService.AParaitre$()) {
      if (this.type() && article.type !== this.type()) {
        continue;
      }
      const titre = this.date(article, { month: 'long', year: 'numeric' });
      const groupe = groupes.find((g) => g.titre === titre);
      if (groupe) {
        groupe.articles.push(article);
      } else {
        groupes.push({ titre, articles: [article] });
      }
    }
    return groupes;
  });

  ngOnInit(): void {
    this.catalogueService.getAParaitre().subscribe();
  }

  date(article: Article, options: Intl.DateTimeFormatOptions): string {
    return new Date(article.dateSortie + 'T00:00:00').toLocaleDateString('fr-BE', options);
  }
}
