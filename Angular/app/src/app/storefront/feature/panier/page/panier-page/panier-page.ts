import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { ApiResponse } from '@shared/core/model/types';
import { PanierService } from '../../service/panier.service';
import { PanierMessage } from '../../enum';
import { LignePanier } from '../../model/types';

@Component({
  selector: 'app-panier-page',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './panier-page.html',
  styleUrl: './panier-page.scss',
})
export class PanierPageComponent implements OnInit {
  private readonly panierService = inject(PanierService);
  routes = AppRoutes;
  panier = this.panierService.Detail$;
  message = signal('');

  ngOnInit(): void {
    this.panierService.detail().subscribe();
  }

  update(ligne: LignePanier, quantite: number): void {
    this.panierService.update({ idArticle: ligne.article.idArticle, quantite }).subscribe((res) => this.showError(res));
  }

  delete(ligne: LignePanier): void {
    this.panierService.delete(ligne.article.idArticle).subscribe();
  }

  valider(): void {
    this.panierService.valider().subscribe((res) => {
      this.showError(res);
      if (res.result) {
        this.message.set('Commande validée, les articles sont réservés.');
      }
      this.panierService.detail().subscribe();
    });
  }

  private showError(res: ApiResponse): void {
    this.message.set(res.result ? '' : PanierMessage[res.code as keyof typeof PanierMessage]);
  }
}
