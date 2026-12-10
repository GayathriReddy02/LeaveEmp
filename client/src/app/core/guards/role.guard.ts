import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { Role } from '../models/user.model';

// Common dashboard redirect function
function redirectToDashboard(router: Router, role: Role) {
  switch (role) {
    case 'Admin':
      return router.createUrlTree(['/admin/dashboard']);

    case 'Manager':
      return router.createUrlTree(['/manager/dashboard']);

    case 'Employee':
      return router.createUrlTree(['/employee/dashboard']);

    default:
      return router.createUrlTree(['/login']);
  }
}

// Role Guard
export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentRole = authService.role();

  const allowedRoles: Role[] = route.data['roles'] ?? [];

  if (!authService.token() || !currentRole) {
    return router.createUrlTree(['/login']);
  }

  if (allowedRoles.includes(currentRole)) {
    return true;
  }

  return redirectToDashboard(router, currentRole);
};

// Guest Guard
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentRole = authService.role();

  if (!authService.token() || !currentRole) {
    return true;
  }

  return redirectToDashboard(router, currentRole);
};
