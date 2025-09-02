import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, from } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface SupabaseUser {
  id: string;
  email: string;
  role?: string;
  groups?: string[];
}

export interface AuthState {
  user: SupabaseUser | null;
  isAuthenticated: boolean;
  loading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SupabaseAuthService {
  private authState = new BehaviorSubject<AuthState>({
    user: null,
    isAuthenticated: false,
    loading: true
  });

  public authState$ = this.authState.asObservable();

  constructor(private http: HttpClient) {
    this.initializeAuth();
  }

  private async initializeAuth() {
    try {
      // Check for existing session
      const session = this.getStoredSession();
      if (session) {
        this.authState.next({
          user: session.user,
          isAuthenticated: true,
          loading: false
        });
      } else {
        this.authState.next({
          user: null,
          isAuthenticated: false,
          loading: false
        });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      this.authState.next({
        user: null,
        isAuthenticated: false,
        loading: false
      });
    }
  }

  async signInWithOIDC(): Promise<void> {
    const oidcUrl = `${environment.supabase.url}/auth/v1/authorize?` +
      `client_id=${environment.supabase.oidc.clientId}&` +
      `redirect_uri=${encodeURIComponent(environment.supabase.oidc.redirectUrl)}&` +
      `response_type=code&` +
      `scope=openid email profile&` +
      `state=${this.generateState()}`;

    // Store state for verification
    localStorage.setItem('oidc_state', this.generateState());
    
    // Redirect to Supabase OIDC
    window.location.href = oidcUrl;
  }

  async handleCallback(code: string, state: string): Promise<boolean> {
    try {
      // Verify state
      const storedState = localStorage.getItem('oidc_state');
      if (state !== storedState) {
        throw new Error('Invalid state parameter');
      }

      // Exchange code for tokens
      const response = await this.http.post(`${environment.supabase.url}/auth/v1/token`, {
        grant_type: 'authorization_code',
        client_id: environment.supabase.oidc.clientId,
        code: code,
        redirect_uri: environment.supabase.oidc.redirectUrl
      }).toPromise();

      // Store tokens
      this.storeTokens(response);
      
      // Get user info
      const user = await this.getUserInfo(response.access_token);
      this.storeSession(user);
      
      // Update auth state
      this.authState.next({
        user: user,
        isAuthenticated: true,
        loading: false
      });

      localStorage.removeItem('oidc_state');
      return true;
    } catch (error) {
      console.error('OIDC callback error:', error);
      return false;
    }
  }

  async signOut(): Promise<void> {
    try {
      // Clear local storage
      this.clearSession();
      
      // Update auth state
      this.authState.next({
        user: null,
        isAuthenticated: false,
        loading: false
      });

      // Call BFF logout endpoint
      await this.http.post('/api/auth/logout', {}).toPromise();
      
      // Redirect to Supabase logout
      const logoutUrl = `${environment.supabase.url}/auth/v1/logout?redirect_to=${encodeURIComponent(window.location.origin)}`;
      window.location.href = logoutUrl;
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  getAccessToken(): string | null {
    return localStorage.getItem('supabase_access_token');
  }

  isAuthenticated(): boolean {
    return this.authState.value.isAuthenticated;
  }

  getCurrentUser(): SupabaseUser | null {
    return this.authState.value.user;
  }

  private async getUserInfo(accessToken: string): Promise<SupabaseUser> {
    const response = await this.http.get(`${environment.supabase.url}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    }).toPromise();

    return {
      id: response.sub || response.id,
      email: response.email,
      role: response.role,
      groups: response.app_metadata?.groups || []
    };
  }

  private storeTokens(tokens: any) {
    localStorage.setItem('supabase_access_token', tokens.access_token);
    if (tokens.refresh_token) {
      localStorage.setItem('supabase_refresh_token', tokens.refresh_token);
    }
  }

  private storeSession(user: SupabaseUser) {
    localStorage.setItem('supabase_user', JSON.stringify(user));
  }

  private getStoredSession(): { user: SupabaseUser } | null {
    const user = localStorage.getItem('supabase_user');
    return user ? { user: JSON.parse(user) } : null;
  }

  private clearSession() {
    localStorage.removeItem('supabase_access_token');
    localStorage.removeItem('supabase_refresh_token');
    localStorage.removeItem('supabase_user');
    localStorage.removeItem('oidc_state');
  }

  private generateState(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }
}
