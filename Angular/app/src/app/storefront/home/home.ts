import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';

import { cataloguePrice, dragonBall, jujutsu, luffy, naruto, onePiece } from '../feature/catalogue/model/catalogue-product';

const SHELF_LIMIT = 10;

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', './home-selection.scss'],
})
export class HomeComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');

  readonly featured = [
    {
      title: 'Mangas & goodies',
      description: 'Les séries à lire et les figurines à collectionner.',
      link: [AppRoutes.CATALOGUE],
      products: [onePiece, luffy],
    },
    {
      title: 'Place aux exorcistes',
      description: 'Entre dans l’univers de Jujutsu Kaisen.',
      link: [AppRoutes.CATALOGUE, jujutsu.id],
      products: [jujutsu],
    },
    {
      title: 'Luffy quitte les pages',
      description: 'Le capitaine au chapeau de paille débarque en figurine.',
      link: [AppRoutes.CATALOGUE, luffy.id],
      products: [luffy],
    },
  ];

  readonly routes = AppRoutes;
  readonly price = cataloguePrice;
  readonly shelves = [
    {
      id: 'meilleures-ventes',
      title: 'Meilleures ventes',
      products: [onePiece, jujutsu, dragonBall, luffy, naruto].slice(0, SHELF_LIMIT),
    },
    {
      id: 'derniers-arrivages',
      title: 'Derniers arrivages',
      products: [naruto, dragonBall, jujutsu, onePiece].slice(0, SHELF_LIMIT),
    },
  ];
  readonly slideIndex = signal(0);

  constructor() {
    afterNextRender(() => {
      const carousel = this.hero().nativeElement;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const timer = window.setInterval(() => {
        if (document.hidden || reducedMotion.matches || carousel.querySelector(':focus-visible')) return;

        this.slideIndex.update((index) => (index + 1) % this.featured.length);
      }, 5000);

      this.destroyRef.onDestroy(() => window.clearInterval(timer));
    });
  }
}
