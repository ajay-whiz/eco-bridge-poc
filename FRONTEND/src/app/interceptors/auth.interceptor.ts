import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SupabaseAuthService } from '../services/supabase-auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private supabaseAuth: SupabaseAuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Only add auth header for API calls to our backend
    if (request.url.includes('/api/') || request.url.includes('/conversations/')) {
      const token = this.supabaseAuth.getAccessToken();
      
      if (token) {
        request = request.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    }

    return next.handle(request);
  }
}
