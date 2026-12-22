import { Component, DestroyRef, ElementRef, OnInit, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { CatalogueService } from '../feature/catalogue/service/catalogue.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', './home-selection.scss'],
})
export class HomeComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalogueService = inject(CatalogueService);
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');

  readonly featured = [
    {
      title: 'Mangas & goodies',
      description: 'Les séries à lire et les figurines à collectionner.',
      images: ['onepiece.jpg', 'luffy.png'],
    },
    {
      title: 'Place aux exorcistes',
      description: 'Entre dans l’univers de Jujutsu Kaisen.',
      images: ['jujutsu.jpg'],
    },
    {
      title: 'Luffy quitte les pages',
      description: 'Le capitaine au chapeau de paille débarque en figurine.',
      images: ['luffy.png'],
    },
  ];

  readonly routes = AppRoutes;
  readonly list = this.catalogueService.List$;
  readonly aParaitre = this.catalogueService.AParaitre$;
  readonly shelves = computed(() => [
    { id: 'promotions', title: 'Promotions du mois', products: this.list().filter((a) => a.prixPromotionnel) },
    { id: 'derniers-arrivages', title: 'Derniers livres arrivés', products: this.list().filter((a) => a.type === 'livre').slice(0, 8) },
    { id: 'bientot-disponibles', title: 'Bientôt disponibles', products: this.aParaitre().slice(0, 4) },
  ].filter((shelf) => shelf.products.length > 0));
  readonly slideIndex = signal(0);

  jour(date: string | null): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('fr-BE', { day: '2-digit', month: 'short' });
  }

  ngOnInit(): void {
    this.catalogueService.getAll({ tri: 'recent' }).subscribe();
    this.catalogueService.getAParaitre().subscribe();
  }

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
