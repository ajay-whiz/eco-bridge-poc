import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { SupabaseAuthService } from '../../services/supabase-auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="card">
          <div class="card-body">
            <h2 class="card-title text-center mb-4">Sign In</h2>
            
            <div *ngIf="error" class="alert alert-danger" role="alert">
              {{ getErrorMessage(error) }}
            </div>
            
            <div class="d-grid gap-2">
              <button 
                class="btn btn-primary btn-lg" 
                (click)="signIn()"
                [disabled]="loading">
                <span *ngIf="loading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                {{ loading ? 'Signing in...' : 'Sign in with SSO' }}
              </button>
            </div>
            
            <div class="text-center mt-3">
              <small class="text-muted">
                You will be redirected to our secure authentication provider
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background-color: #f8f9fa;
    }
    
    .login-card {
      width: 100%;
      max-width: 400px;
    }
    
    .card {
      border: none;
      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
    }
  `]
})
export class LoginComponent {
  loading = false;
  error: string | null = null;

  constructor(
    private supabaseAuth: SupabaseAuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Check for error parameters
    this.route.queryParams.subscribe(params => {
      this.error = params['error'] || null;
    });
  }

  async signIn() {
    try {
      this.loading = true;
      this.error = null;
      
      // Store return URL if provided
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      if (returnUrl) {
        localStorage.setItem('returnUrl', returnUrl);
      }
      
      await this.supabaseAuth.signInWithOIDC();
    } catch (error) {
      console.error('Sign in error:', error);
      this.error = 'Failed to initiate sign in. Please try again.';
      this.loading = false;
    }
  }

  getErrorMessage(error: string): string {
    switch (error) {
      case 'auth_failed':
        return 'Authentication failed. Please try again.';
      case 'callback_error':
        return 'There was an error processing your authentication. Please try again.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }
}
