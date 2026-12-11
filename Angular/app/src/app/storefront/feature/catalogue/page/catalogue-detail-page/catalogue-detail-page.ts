import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppRoutes } from '@shared/routes/enum';
import { cataloguePrice, catalogueProducts } from '../../model/catalogue-product';

@Component({
  selector: 'app-catalogue-detail-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './catalogue-detail-page.html',
  styleUrl: './catalogue-detail-page.scss',
})
export class CatalogueDetailPageComponent {
  readonly routes = AppRoutes;
  readonly id = input.required<string>();
  readonly product = computed(() => catalogueProducts.find((product) => product.id === this.id()));
  readonly price = cataloguePrice;
  readonly quantity = linkedSignal({ source: this.product, computation: () => 1 });

  changeQuantity(change: number): void {
    this.quantity.update((current) => Math.max(1, current + change));
  }
}
