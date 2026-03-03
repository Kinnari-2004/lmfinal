import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const noAuthUrls = ['/api/auth/login', '/api/auth/register'];
  const isPublic = noAuthUrls.some(url => req.url.includes(url));

  if (!isPublic && auth.token) {
    const cloned = req.clone({
      setHeaders: { Authorization: `Bearer ${auth.token}` }
    });
    return next(cloned);
  }
  return next(req);
};
