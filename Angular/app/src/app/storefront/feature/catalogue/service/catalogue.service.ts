import { Injectable, inject, signal, WritableSignal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '@shared/api/service/api.service';
import { ApiResponse } from '@shared/core/model/types';
import { ApiURI } from '@shared/api/enum';
import { Article, ArticleFilter, Categorie } from '../model/types';

@Injectable({ providedIn: 'root' })
export class CatalogueService {
  private readonly api = inject(ApiService);

  List$: WritableSignal<Article[]> = signal([]);
  Detail$: WritableSignal<Article | null> = signal(null);
  Categories$: WritableSignal<Categorie[]> = signal([]);
  AParaitre$: WritableSignal<Article[]> = signal([]);

  getAll(filter: ArticleFilter = {}): Observable<ApiResponse> {
    const params = new URLSearchParams(Object.entries(filter).filter(([, value]) => !!value));
    return this.api.get(`${ApiURI.ARTICLE_LIST}?${params}`).pipe(
      tap((res: ApiResponse) => {
        if (res.result) {
          this.List$.set(res.data);
        }
      })
    );
  }

  getAParaitre(): Observable<ApiResponse> {
    return this.api.get(`${ApiURI.ARTICLE_LIST}?disponibilite=a_paraitre`).pipe(
      tap((res: ApiResponse) => {
        if (res.result) {
          this.AParaitre$.set(res.data);
        }
      })
    );
  }

  detail(id: string): Observable<ApiResponse> {
    this.Detail$.set(null);
    return this.api.get(ApiURI.ARTICLE_DETAIL + id).pipe(
      tap((res: ApiResponse) => {
        if (res.result) {
          this.Detail$.set(res.data);
        }
      })
    );
  }

  getCategories(): Observable<ApiResponse> {
    return this.api.get(ApiURI.CATEGORIE_LIST).pipe(
      tap((res: ApiResponse) => {
        if (res.result) {
          this.Categories$.set(res.data);
        }
      })
    );
  }
}
