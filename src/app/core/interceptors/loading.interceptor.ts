import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
} from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LoadingInterceptor implements HttpInterceptor {
  private requestsSubject = new BehaviorSubject<number>(0);
  public requests$ = this.requestsSubject.asObservable();

  constructor() {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const currentRequests = this.requestsSubject.value;
    this.requestsSubject.next(currentRequests + 1);

    return next.handle(request).pipe(
      tap(
        () => {
          const currentRequests = this.requestsSubject.value;
          this.requestsSubject.next(Math.max(0, currentRequests - 1));
        },
        () => {
          const currentRequests = this.requestsSubject.value;
          this.requestsSubject.next(Math.max(0, currentRequests - 1));
        }
      )
    );
  }
}
