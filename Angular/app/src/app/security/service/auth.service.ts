import { Injectable, inject, signal, WritableSignal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '@shared/api/service/api.service';
import { TokenService } from '@shared/api/service/token.service';
import { ApiResponse } from '@shared/core/model/types';
import { ApiURI } from '@shared/api/enum';
import { SignInDto } from '../data/dto/signin.dto';
import { SignUpDto } from '../data/dto/signup.dto';
import { UpdateAddressDto } from '../data/dto/update-address.dto';
import { UpdatePasswordDto } from '../data/dto/update-password.dto';
import { Utilisateur } from '../data/model/utilisateur';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly tokenService = inject(TokenService);

  currentUser$: WritableSignal<Utilisateur | null> = signal(null);

  signIn(payload: SignInDto): Observable<ApiResponse> {
    return this.api.post(ApiURI.SIGN_IN, payload).pipe(
      tap((res: ApiResponse) => this.handleSession(res))
    );
  }

  signUp(payload: SignUpDto): Observable<ApiResponse> {
    return this.api.post(ApiURI.SIGN_UP, payload).pipe(
      tap((res: ApiResponse) => this.handleSession(res))
    );
  }

  me(): Observable<ApiResponse> {
    return this.api.get(ApiURI.ME).pipe(
      tap((res: ApiResponse) => {
        if (res.result) {
          this.currentUser$.set(res.data as Utilisateur);
        }
      })
    );
  }

  updateAddress(payload: UpdateAddressDto): Observable<ApiResponse> {
    return this.api.put(ApiURI.UPDATE_ADDRESS, payload).pipe(
      tap((res: ApiResponse) => {
        if (res.result) {
          this.currentUser$.set(res.data as Utilisateur);
        }
      })
    );
  }

  updatePassword(payload: UpdatePasswordDto): Observable<ApiResponse> {
    return this.api.put(ApiURI.UPDATE_PASSWORD, payload);
  }

  logout(): Observable<ApiResponse> {
    return this.api.post(ApiURI.LOGOUT, {}).pipe(
      tap(() => this.signOut())
    );
  }

  signOut(): void {
    this.currentUser$.set(null);
    this.tokenService.setToken({ token: '', refreshToken: '', isEmpty: true });
  }

  private handleSession(res: ApiResponse): void {
    if (res.result) {
      // Nouvelle session : l'utilisateur précédent ne doit plus être affiché
      this.currentUser$.set(null);
      this.tokenService.setToken({ ...res.data, isEmpty: false });
    }
  }
}
