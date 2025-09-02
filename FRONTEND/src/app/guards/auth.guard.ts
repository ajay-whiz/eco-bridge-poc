import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, map } from 'rxjs';
import { SupabaseAuthService } from '../services/supabase-auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private supabaseAuth: SupabaseAuthService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    return this.supabaseAuth.authState$.pipe(
      map(authState => {
        if (authState.loading) {
          // Still loading, wait
          return false;
        }
        
        if (authState.isAuthenticated && authState.user) {
          return true;
        }
        
        // Not authenticated, redirect to login
        this.router.navigate(['/login']);
        return false;
      })
    );
  }
}
