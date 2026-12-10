import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, catchError, of } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);

  const router = inject(Router);

  const token = authService.token();

  if (!token) {
    return router.createUrlTree(['/login']);
  }

  return authService.getCurrentUser().pipe(
    map((response) => {
      if (authService.token() !== token) {
        return router.createUrlTree(['/login']);
      }

      authService.updateCurrentUser(response.user);

      return true;
    }),

    catchError((error) => {
      if (error.status === 401 && authService.token() === token) {
        authService.logout();
      }

      return of(router.createUrlTree(['/login']));
    }),
  );
};
