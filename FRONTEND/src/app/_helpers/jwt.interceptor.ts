import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

import { environment } from '../../environments/environment';
import { AuthService } from '../_services/auth/auth.service';
import { UniversalStorageService } from '../_services/universal-storage-service/universal-storage.service';
import { PRO_USER_ROLES } from '../constant';
import { tap } from 'rxjs/operators';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  constructor(private _router: Router,
    private cookieService: UniversalStorageService,
    private _auth: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object) {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('autoLoginInProgress', 'false')
      }
  }

  public intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let dummyString = ''
    if (isPlatformBrowser(this.platformId)) {
      dummyString = window.location.href
      dummyString = dummyString.split('=')[1]
      if (dummyString)
        dummyString = dummyString.replace(/[^A-Za-z]+/g, '')
    }
    const url = this._router.url
    if (url && url != "/" && !url.includes("http")) {
      this.cookieService.setItem("returnUrl", url)
    }

    if (this._auth.getToken() && !request.headers.has('Authorization') && !request.url.includes('uploads/thumb')) {
      if (request.url.startsWith(environment.apiUrl)) {
        request = request.clone({
          setHeaders: {
            Authorization: `${this._auth.getToken()}`
          }
        });
      }
    }
    return next.handle(request).pipe(
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          // do stuff with response if you want
          if (!this._auth.getToken() && this._auth.isTokenExpired()) {
            if (localStorage.getItem('autoLoginInProgress')== 'false') {
              this.doCheckForCookieLogin();
            }
          }
        }
      }, (error: any) => {
        if (error instanceof HttpErrorResponse) {
          switch (error.status) {
            case 401:
              this._auth.nodeBBAndWPLogout();
              this._auth.removeToken();
              this._router.navigate(['/signin']);
              break;
            case 403:
              console.error('STATUS CODE :: 403 =>', error.error);
              // this._router.navigate(['/']);
              break;
            default:
          }
        }
      })
    );
  }

  doCheckForCookieLogin() {
    const userCredentials = this.cookieService.getItem("userCred");
    const userCredentialsExpiry = this.cookieService.getItem("expiry");
    if (userCredentials) {
      const today = new Date()
      const userData = JSON.parse(userCredentials)
      const userCredentialExpiry = JSON.parse(userCredentialsExpiry)
      const dateTemp = new Date(userCredentialExpiry)

      

      // Temprary conditions only for testing
      // if (userData.remember_me) {
      //   if ((today.getMinutes() - dateTemp.getMinutes()) <= 20) {
      //     // this.loginComponentSource.next(userData);
      
      //     this.cookieService.setItem('returnUrl', this._router.url)
      //     this._router.navigate(['/signin'], { queryParams: { redirect: "autologin" } });
      //     return false;
      //   } else {
      
      //   }
      // } else {
      //   if ((today.getMinutes() - dateTemp.getMinutes()) <= 10) {
      //     // debugger
      //     // this.loginComponentSource.next(userData);
      //     this.cookieService.setItem('returnUrl', this._router.url)
      //     this._router.navigate(['/signin'], { queryParams: { redirect: "autologin" } });
      //     return false;
      //   } else {
      //   }
      // }

      this.cookieService.setItem("autologin", "autologin");
      this.cookieService.setItem("returnUrl", this._router.url);
      let url: any = null
      if (PRO_USER_ROLES.indexOf(userData.userType) > -1) {
        url = ['/signin/pro']
      } else {
        url = ['/signin']
      }
      let timeDifference = dateTemp.getTime() - today.getTime()
      let daysDifference = timeDifference / (1000 * 60 * 60 * 24)


      // Testing logic
      const time = today.getMinutes() - dateTemp.getMinutes()
      if (userData.remember_me) {
        if (time <= 10) {
          this._router.navigate(url);
          return false;
        }
      } else {
        if (time <= 5) {
          this._router.navigate(url);
          return false;
        }
      }

      // Actual logic
      // if (userData.remember_me) {
      //   if (daysDifference <= 30) {
      //     this._router.navigate(url);
      //     return false;
      //   }
      // } else {
      //   if (daysDifference <= 7) {
      //     this._router.navigate(url);
      //     return false;
      //   }
      // }



    } else {
      this.cookieService.removeItem("autologin");
    }
    // this._router.navigate(['/signin'], { queryParams: { returnUrl: state.url } });

  }


  getMinDiff(startDate, endDate) {

    const msInMinute = 60 * 1000;
    return Math.round(
      Math.abs(endDate.getTime() - startDate.getTime()) / msInMinute
    );
  }

  diff_minutes(dt2, dt1) {
    const diff = dt2.getMinutes() - dt1.getMinutes()
    return diff;
  }

}
