import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SupabaseAuthService } from './supabase-auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LogoutService {
  constructor(
    private supabaseAuth: SupabaseAuthService,
    private http: HttpClient
  ) {}

  async logout(): Promise<void> {
    try {
      // Clear local session
      await this.supabaseAuth.signOut();
      
      // Call BFF logout endpoint
      try {
        await this.http.post('/api/auth/logout', {}).toPromise();
      } catch (error) {
        console.warn('BFF logout failed:', error);
      }
      
      // Call NodeBB logout endpoint
      try {
        await this.http.post('/conversations/logout', {}).toPromise();
      } catch (error) {
        console.warn('NodeBB logout failed:', error);
      }
      
      // Call Strapi logout endpoint
      try {
        await this.http.post('/cms/admin/logout', {}).toPromise();
      } catch (error) {
        console.warn('Strapi logout failed:', error);
      }
      
      // Redirect to Supabase central logout
      const logoutUrl = `${environment.supabase.url}/auth/v1/logout?redirect_to=${encodeURIComponent(window.location.origin)}`;
      window.location.href = logoutUrl;
      
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: redirect to home page
      window.location.href = '/';
    }
  }

  async logoutFromAllApps(): Promise<void> {
    try {
      // Clear all local storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Clear cookies
      document.cookie.split(";").forEach(function(c) { 
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
      });
      
      // Call logout on all apps
      await this.logout();
      
    } catch (error) {
      console.error('Full logout error:', error);
      // Force redirect to home
      window.location.href = '/';
    }
  }
}
