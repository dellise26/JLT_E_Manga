import { HttpErrorResponse, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, catchError, switchMap, tap } from 'rxjs';
import { environment } from '@env';
import { TokenService } from './token.service';
import { ApiService } from './api.service';
import { Token } from '../model/types';
import { ApiResponse } from '@shared/core/model/types';
import { ApiURI } from '../enum';
import { AddTokenHeaderFn, HttpInterceptorHandlerFn, HttpInterceptorCommonErrorHandlerFn } from '../type';
import { AppNode } from '@shared/routes/enum';

const baseURL: string = environment.apiURL;
const publicRoute: string[] = [
  `${baseURL}`,
  `${baseURL}account/signin`,
  `${baseURL}account/admin-signin`,
  `${baseURL}account/signup`,
  `${baseURL}account/google`,
  `${baseURL}account/google/config`,
  `${baseURL}account/refresh`
];

// Main function of httpInterceptor
export const HttpInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  // if route is public
  if (!req.url.startsWith(baseURL) || publicRoute.includes(req.url) || req.url.startsWith(`${baseURL}article/`)) {
    return next(req);
  }
  // if route is not public
  const tokenService = inject(TokenService);
  const router: Router = inject(Router);
  if (!tokenService.token$().isEmpty) {
    const api: ApiService = inject(ApiService);
    return next(setTokenInHeader(req, tokenService.token$().token))
      .pipe(catchError((err: HttpErrorResponse) => handleError(err, req, next, tokenService, router, api)));
  }
  // We need to redirect because don't have access (no token)
  return redirectToPublic(router, tokenService);
};

// function for navigate to public part ... this is called many time in the flow
// The session is cleared first, otherwise the guards would bounce between /account and /dashboard
const redirectToPublic: (router: Router, tokenService: TokenService) => Observable<any> =
  (router: Router, tokenService: TokenService) => {
    tokenService.setToken({ token: '', refreshToken: '', isEmpty: true });
    router.navigate([AppNode.REDIRECT_TO_PUBLIC]).then();
    return EMPTY;
  };

// function for set Token in header... we call it twice in the http interceptor flow
const setTokenInHeader: AddTokenHeaderFn = (req: HttpRequest<any>, token: string): HttpRequest<any> => {
  return req.clone({
    headers: req.headers.set('Authorization', `Bearer ${token}`)
  });
};

// Function handle the 401 error
const handleError: HttpInterceptorHandlerFn = (err: HttpErrorResponse, req: HttpRequest<any>, next: HttpHandlerFn,
  tokenService: TokenService, router: Router, api: ApiService): Observable<any> => {
  // ok at this stage, we send a request to api with token, but it's seems expired... so we try to refresh it!
  if (err.status === 401 || err.status === 403) {
    // but before refresh it , we must try to see if refresh token exit.. in theory yes because we can be here if token.isEmpty
    if (!tokenService.token$().isEmpty) {
      return api.post(ApiURI.REFRESH_TOKEN, { refresh: tokenService.token$().refreshToken })
        .pipe(
          switchMap((result: ApiResponse) => {
            if (result.result) {
              // Finally if we get new token, we retry
              return next(setTokenInHeader(req, result.data.token)).pipe(
                catchError((err: HttpErrorResponse) => handleCommonError(err)),
                // if we pass here, that's mean we don't have error otherwise we go to catchError
                tap(() => tokenService.setToken({ ...result.data as Token, isEmpty: false }))
              );
            }
            // Redirect because the refresh token is expired too
            return redirectToPublic(router, tokenService);
          }));
    }
    // Redirect because the refresh token is not exist
    return redirectToPublic(router, tokenService);
  }
  // Here we can show something to client? Maybe a toaster or ....
  return handleCommonError(err);
};

const handleCommonError: HttpInterceptorCommonErrorHandlerFn = (err: HttpErrorResponse): Observable<any> => {
  throw (err);
};
