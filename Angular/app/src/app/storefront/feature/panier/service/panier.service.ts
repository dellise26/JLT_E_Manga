import { Injectable, inject, signal, WritableSignal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '@shared/api/service/api.service';
import { ApiResponse } from '@shared/core/model/types';
import { ApiURI } from '@shared/api/enum';
import { Panier, PanierAjoutPayload } from '../model/types';

@Injectable({ providedIn: 'root' })
export class PanierService {
  private readonly api = inject(ApiService);

  Detail$: WritableSignal<Panier> = signal({ lignes: [], nombreArticles: 0, total: 0 });

  detail(): Observable<ApiResponse> {
    return this.api.get(ApiURI.PANIER_DETAIL).pipe(tap((res: ApiResponse) => this.refresh(res)));
  }

  create(payload: PanierAjoutPayload): Observable<ApiResponse> {
    return this.api.post(ApiURI.PANIER_CREATE, payload).pipe(tap((res: ApiResponse) => this.refresh(res)));
  }

  update(payload: PanierAjoutPayload): Observable<ApiResponse> {
    return this.api.put(ApiURI.PANIER_UPDATE, payload).pipe(tap((res: ApiResponse) => this.refresh(res)));
  }

  delete(idArticle: string): Observable<ApiResponse> {
    return this.api.delete(ApiURI.PANIER_DELETE + idArticle).pipe(tap((res: ApiResponse) => this.refresh(res)));
  }

  valider(): Observable<ApiResponse> {
    return this.api.post(ApiURI.PANIER_VALIDER, {});
  }

  clear(): void {
    this.Detail$.set({ lignes: [], nombreArticles: 0, total: 0 });
  }

  private refresh(res: ApiResponse): void {
    if (res.result) {
      this.Detail$.set(res.data);
    }
  }
}
