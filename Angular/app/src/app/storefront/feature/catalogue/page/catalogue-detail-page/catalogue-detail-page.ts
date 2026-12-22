import { Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { TokenService } from '@shared/api/service/token.service';
import { CatalogueService } from '../../service/catalogue.service';
import { PanierService } from '../../../panier/service/panier.service';
import { PanierMessage } from '../../../panier/enum';

@Component({
  selector: 'app-catalogue-detail-page',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './catalogue-detail-page.html',
  styleUrl: './catalogue-detail-page.scss',
})
export class CatalogueDetailPageComponent implements OnInit {
  @Input() id!: string;
  private readonly catalogueService = inject(CatalogueService);
  private readonly panierService = inject(PanierService);
  private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);
  routes = AppRoutes;
  article = this.catalogueService.Detail$;
  quantity = signal(1);
  message = signal('');
  added = signal(false);
  sortie = computed(() => {
    const date = this.article()?.dateSortie;
    return date ? new Date(date + 'T00:00:00').toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  });

  ngOnInit(): void {
    this.catalogueService.detail(this.id).subscribe();
  }

  changeQuantity(change: number): void {
    this.quantity.update((value) => Math.min(this.article()!.stock, Math.max(1, value + change)));
    this.added.set(false);
  }

  add(): void {
    if (this.tokenService.token$().isEmpty) {
      this.router.navigate([AppRoutes.PUBLIC]).then();
      return;
    }
    this.panierService.create({ idArticle: this.id, quantite: this.quantity() }).subscribe((res) => {
      this.added.set(res.result);
      this.message.set(res.result ? '' : PanierMessage[res.code as keyof typeof PanierMessage]);
    });
  }
}
