import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  const router = inject(Router);

  const token = authService.token();

  const isBackendApi = req.url.startsWith('http://localhost:5000/api/');

  const isPublicApi =
    req.url === 'http://localhost:5000/api/auth/login' ||
    req.url === 'http://localhost:5000/api/auth/register';

  if (!isBackendApi || isPublicApi) {
    return next(req);
  }

  let authReq = req;

  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(authReq).pipe(
    catchError((error) => {
      if (error.status === 401 && authService.token() === token) {
        authService.logout();

        router.navigate(['/login']);
      }

      return throwError(() => error);
    }),
  );
};
