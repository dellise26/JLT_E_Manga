import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogueService } from '../../service/catalogue.service';
import { ArticleFilter } from '../../model/types';

@Component({
  selector: 'app-catalogue-list-page',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './catalogue-list-page.html',
  styleUrl: './catalogue-list-page.scss',
})
export class CatalogueListPageComponent implements OnInit {
  private readonly catalogueService = inject(CatalogueService);
  list = this.catalogueService.List$;
  categories = this.catalogueService.Categories$;
  filter = signal<ArticleFilter>({ tri: 'recent' });
  filtersOpen = signal(false);

  ngOnInit(): void {
    this.catalogueService.getCategories().subscribe();
    this.search();
  }

  setFilter(key: keyof ArticleFilter, value: string): void {
    this.filter.update((filter) => ({ ...filter, [key]: value }));
    this.search();
  }

  reset(): void {
    this.filter.set({ tri: 'recent' });
    this.search();
  }

  private search(): void {
    this.catalogueService.getAll(this.filter()).subscribe();
  }
}
