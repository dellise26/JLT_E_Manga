import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { cataloguePrice, catalogueProducts, CatalogueProductType } from '../../model/catalogue-product';

type TypeFilter = CatalogueProductType | '';

function normalizeSearch(value: string): string {
  return value.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

@Component({
  selector: 'app-catalogue-list-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './catalogue-list-page.html',
  styleUrl: './catalogue-list-page.scss',
})
export class CatalogueListPageComponent {
  readonly price = cataloguePrice;
  readonly query = signal('');
  readonly type = signal<TypeFilter>('');
  readonly category = signal('');
  readonly availability = signal('');
  readonly sort = signal('pertinence');
  readonly filtersOpen = signal(false);

  readonly types: ReadonlyArray<{ value: TypeFilter; label: string }> = [
    { value: '', label: 'Tous' },
    { value: 'livre', label: 'Mangas' },
    { value: 'goodie', label: 'Goodies' },
  ];

  private readonly productsByType = computed(() => {
    const type = this.type();
    return type ? catalogueProducts.filter((product) => product.type === type) : catalogueProducts;
  });

  readonly categories = computed(() =>
    [...new Set(this.productsByType().map((product) => product.category))].sort((a, b) => a.localeCompare(b, 'fr'))
  );

  readonly results = computed(() => {
    const query = normalizeSearch(this.query());
    const isbn = /^[\d\s-]+$/.test(query) ? query.replace(/\D/g, '') : '';
    const category = this.category();
    const availability = this.availability();
    const results = this.productsByType().filter((product) =>
      (!query || normalizeSearch(product.name).includes(query) || (isbn && product.isbn?.includes(isbn))) &&
      (!category || product.category === category) &&
      (!availability || product.inStock === (availability === 'en-stock'))
    );

    switch (this.sort()) {
      case 'prix-croissant':
        return results.sort((a, b) => a.price - b.price);
      case 'prix-decroissant':
        return results.sort((a, b) => b.price - a.price);
      case 'titre':
        return results.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
      default:
        return results;
    }
  });

  selectType(type: TypeFilter): void {
    this.type.set(type);
    if (!this.categories().includes(this.category())) this.category.set('');
  }

  resetFilters(): void {
    this.query.set('');
    this.type.set('');
    this.category.set('');
    this.availability.set('');
    this.sort.set('pertinence');
  }
}
