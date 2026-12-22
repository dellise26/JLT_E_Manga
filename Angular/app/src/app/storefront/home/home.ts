import { Component, DestroyRef, ElementRef, OnInit, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { CatalogueService } from '../feature/catalogue/service/catalogue.service';
import { Article } from '../feature/catalogue/model/types';

@Component({
  selector: 'app-home',
  imports: [RouterLink, DecimalPipe, NgTemplateOutlet],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', './home-selection.scss', './home-soon.scss', './home-decor.scss'],
})
export class HomeComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogueService = inject(CatalogueService);
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');

  readonly slides = [
    {
      titre: 'Mangas & goodies',
      description: 'Les séries à lire et les figurines à collectionner.',
      images: ['dragonball.jpg', 'onepiece.jpg', 'jujutsu.jpg', 'luffy.png'],
      action: 'Voir le catalogue',
      article: '',
    },
    {
      titre: 'Place aux exorcistes',
      description: 'Entre dans l’univers de Jujutsu Kaisen.',
      images: ['jujutsu.jpg'],
      action: 'Voir le manga',
      article: 'Jujutsu Kaisen — Tome 1',
    },
    {
      titre: 'Luffy quitte les pages',
      description: 'Le capitaine au chapeau de paille débarque en figurine.',
      images: ['onepiece.jpg', 'luffy.png'],
      action: 'Voir la figurine',
      article: 'Figurine Luffy',
    },
  ];

  readonly routes = AppRoutes;
  readonly list = this.catalogueService.List$;
  readonly aParaitre = this.catalogueService.AParaitre$;
  readonly promotions = computed(() => this.list().filter((a) => a.prixPromotionnel));
  readonly mangas = computed(() => this.list().filter((a) => a.type === 'livre').slice(0, 8));
  readonly slideIndex = signal(0);

  constructor() {
    afterNextRender(() => {
      const carousel = this.hero().nativeElement;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const timer = window.setInterval(() => {
        if (document.hidden || reducedMotion.matches || carousel.querySelector(':focus')) return;

        this.slideIndex.update((index) => (index + 1) % this.slides.length);
      }, 5000);

      this.destroyRef.onDestroy(() => window.clearInterval(timer));
    });
  }

  ngOnInit(): void {
    this.catalogueService.getAll({ tri: 'recent' }).subscribe();
    this.catalogueService.getAParaitre().subscribe();
  }

  lien(titre: string): string[] {
    const article = this.list().find((a) => a.titre === titre);
    return article ? [this.routes.CATALOGUE, article.idArticle] : [this.routes.CATALOGUE];
  }

  image(article: Article): string {
    return '/assets/storefront/' + (article.image ?? 'placeholder.svg');
  }

  reduction(article: Article): number {
    return Math.round((1 - article.prixPromotionnel! / article.prix) * 100);
  }

  date(article: Article, options: Intl.DateTimeFormatOptions): string {
    return new Date(article.dateSortie + 'T00:00:00').toLocaleDateString('fr-BE', options);
  }
}
