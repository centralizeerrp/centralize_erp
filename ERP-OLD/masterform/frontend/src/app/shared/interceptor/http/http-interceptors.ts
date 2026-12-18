import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
// import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
// import { ToastrService } from 'ngx-toastr';
// import { catchError } from 'rxjs/operators';

@Injectable()
export class RequestsInterceptor implements HttpInterceptor {
  cookie_value;

  constructor(
    private cookieService: CookieService,
  ) {
    this.cookie_value = this.cookieService.get('access_token');
  }


  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    console.log('test')
    if(this.cookieService.get('access_token')){
      request = request.clone({
        setHeaders: {
          // 'Content-Type' : 'multipart/form-data',
          'Accept'       : 'application/json',
          'withCredentials': 'true',
          'Authorization': `Bearer ${this.cookie_value}`,
          'Access-Control-Allow-Origin': '*'
        },
      });
    }
    return next.handle(request).pipe(
      catchError ((error) => {
        if(error && error.status === 401){
          return this.handle401Error(request, next, error);
        } else {
          return throwError(() => error)
        }

      })
    );
  }

  private handle401Error(
    req: HttpRequest<any>,
    next: HttpHandler,
    originalError: any
  ) {
    /* return this.authService.refreshCookie().pipe(
      switchMap(() => {
        return next.handle(req);
      }),
      catchError((error) => { */
        // localStorage.removeItem('user');
        // localStorage.removeItem('access_token');

        // this.router.navigate(['/']);
        if(localStorage.getItem('user')) localStorage.removeItem('user');
        if(this.cookieService.get('access_token')) this.cookieService.delete('access_token');
        return throwError(() => originalError);
      /* })
    ); */
  }
}
