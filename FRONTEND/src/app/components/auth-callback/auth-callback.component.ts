import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SupabaseAuthService } from '../../services/supabase-auth.service';

@Component({
  selector: 'app-auth-callback',
  template: `
    <div class="auth-callback">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Processing authentication...</span>
      </div>
      <p class="mt-3">Processing authentication...</p>
    </div>
  `,
  styles: [`
    .auth-callback {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
    }
  `]
})
export class AuthCallbackComponent implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private supabaseAuth: SupabaseAuthService
  ) {}

  async ngOnInit() {
    try {
      const code = this.route.snapshot.queryParamMap.get('code');
      const state = this.route.snapshot.queryParamMap.get('state');
      const error = this.route.snapshot.queryParamMap.get('error');

      if (error) {
        console.error('OIDC error:', error);
        this.router.navigate(['/login'], { queryParams: { error } });
        return;
      }

      if (!code || !state) {
        console.error('Missing code or state parameters');
        this.router.navigate(['/login']);
        return;
      }

      // Handle the OIDC callback
      const success = await this.supabaseAuth.handleCallback(code, state);
      
      if (success) {
        // Redirect to intended page or dashboard
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
        this.router.navigate([returnUrl]);
      } else {
        this.router.navigate(['/login'], { queryParams: { error: 'auth_failed' } });
      }
    } catch (error) {
      console.error('Auth callback error:', error);
      this.router.navigate(['/login'], { queryParams: { error: 'callback_error' } });
    }
  }
}
