import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An error occurred';

        if (error.error instanceof ErrorEvent) {
          // Client-side error
          errorMessage = `Error: ${error.error.message}`;
        } else {
          // Server-side error
          if (error.status === 401) {
            // Unauthorized - clear auth and redirect to login
            this.authService.logout();
            errorMessage = 'Unauthorized. Please login again.';
          } else if (error.status === 403) {
            errorMessage = 'Forbidden. You do not have access to this resource.';
            this.router.navigate(['/unauthorized']);
          } else if (error.status === 404) {
            errorMessage = 'Resource not found.';
          } else if (error.status === 422) {
            // Validation error
            if (error.error && error.error.errors) {
              const errors = error.error.errors;
              errorMessage = Object.values(errors).join(', ') as string;
            } else {
              errorMessage = 'Validation error. Please check your input.';
            }
          } else if (error.status === 500) {
            errorMessage = 'Server error. Please try again later.';
          } else if (error.status === 0) {
            errorMessage = 'Network error. Please check your connection.';
          } else {
            errorMessage = error.error?.error || `Error: ${error.statusText}`;
          }
        }

        console.error(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }
}
