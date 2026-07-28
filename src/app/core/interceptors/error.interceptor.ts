import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const isAuthRequest = req.url.includes('/auth/login') || req.url.includes('/auth/register');

  return next(req).pipe(
    catchError((err) => {
      if ([401, 403].includes(err.status) && !isAuthRequest) {
        // Auto logout if 401 Unauthorized or 403 Forbidden response returned from api
        authService.logout();
        router.navigate(['/auth/login']);
      }

      const serverError = err.error;
      const error = typeof serverError === 'string'
        ? serverError
        : serverError?.message || serverError?.Message || serverError?.error || err.statusText || 'Request failed. Please try again.';
      return throwError(() => error);
    })
  );
};
