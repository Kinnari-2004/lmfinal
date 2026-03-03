import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth.service';

export const librarianGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn() && auth.isLibrarian()) return true;
  if (!auth.isLoggedIn()) return router.createUrlTree(['/auth/login']);
  return router.createUrlTree(['/books']);
};
