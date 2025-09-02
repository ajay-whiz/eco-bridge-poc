import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LogoutService } from '../../services/logout.service';

@Component({
  selector: 'app-logout-button',
  template: `
    <div class="logout-container">
      <button 
        class="btn btn-outline-danger" 
        (click)="logout()"
        [disabled]="loading">
        <span *ngIf="loading" class="spinner-border spinner-border-sm me-2" role="status"></span>
        {{ loading ? 'Logging out...' : 'Logout' }}
      </button>
      
      <div class="dropdown mt-2" *ngIf="showAdvancedOptions">
        <button class="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
          Advanced Logout
        </button>
        <ul class="dropdown-menu">
          <li><a class="dropdown-item" (click)="logoutFromAllApps()">Logout from All Apps</a></li>
          <li><a class="dropdown-item" (click)="logoutFromCurrentApp()">Logout from Current App Only</a></li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .logout-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }
    
    .dropdown-item {
      cursor: pointer;
    }
    
    .dropdown-item:hover {
      background-color: #f8f9fa;
    }
  `]
})
export class LogoutButtonComponent {
  loading = false;
  showAdvancedOptions = false;

  constructor(
    private logoutService: LogoutService,
    private router: Router
  ) {}

  async logout() {
    try {
      this.loading = true;
      await this.logoutService.logout();
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: redirect to home
      this.router.navigate(['/']);
    } finally {
      this.loading = false;
    }
  }

  async logoutFromAllApps() {
    try {
      this.loading = true;
      await this.logoutService.logoutFromAllApps();
    } catch (error) {
      console.error('Full logout error:', error);
      // Fallback: redirect to home
      this.router.navigate(['/']);
    } finally {
      this.loading = false;
    }
  }

  async logoutFromCurrentApp() {
    try {
      this.loading = true;
      // Only clear local session and redirect
      localStorage.clear();
      sessionStorage.clear();
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Current app logout error:', error);
      this.router.navigate(['/']);
    } finally {
      this.loading = false;
    }
  }

  toggleAdvancedOptions() {
    this.showAdvancedOptions = !this.showAdvancedOptions;
  }
}
