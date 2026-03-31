import { Injectable, inject } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpHeaders
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get token from localStorage
    const token = localStorage.getItem('bledi_token');
    console.log('[AuthInterceptor] Original request URL:', req.url);
    console.log('[AuthInterceptor] Token found:', token);

    // Clone request and add Authorization header if token exists
    let authReq = req;
    if (token) {
      authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
      console.log('[AuthInterceptor] Request headers after cloning:', authReq.headers.keys());
      console.log('[AuthInterceptor] Authorization header:', authReq.headers.get('Authorization'));
    } else {
      console.warn('[AuthInterceptor] No token found, sending request without Authorization header');
    }

    // Forward request
    return next.handle(authReq);
  }
}