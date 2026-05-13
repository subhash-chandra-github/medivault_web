import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './auth.component.html',
})
export class AuthComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);

  tab     = signal<'login' | 'register'>('login');
  error   = signal<string | null>(null);
  loading = signal(false);

  // Login form
  loginEmail    = '';
  loginPassword = '';

  // Register form
  regName     = '';
  regEmail    = '';
  regPassword = '';
  regConfirm  = '';

  switchTab(t: 'login' | 'register'): void {
    this.tab.set(t);
    this.error.set(null);
  }

  onLogin(): void {
    this.error.set(null);
    if (!this.loginEmail || !this.loginPassword) {
      this.error.set('Please fill in all fields.');
      return;
    }
    this.loading.set(true);
    this.auth.login(this.loginEmail, this.loginPassword).subscribe({
      next:  () => this.router.navigate(['/dashboard']),
      error: (err: Error) => { this.loading.set(false); this.error.set(err.message); },
    });
  }

  onRegister(): void {
    this.error.set(null);
    if (!this.regName || !this.regEmail || !this.regPassword || !this.regConfirm) {
      this.error.set('Please fill in all fields.');
      return;
    }
    if (this.regPassword !== this.regConfirm) {
      this.error.set('Passwords do not match.');
      return;
    }
    if (this.regPassword.length < 6) {
      this.error.set('Password must be at least 6 characters.');
      return;
    }
    this.loading.set(true);
    this.auth.register(this.regName, this.regEmail, this.regPassword).subscribe({
      next:  () => this.router.navigate(['/dashboard']),
      error: (err: Error) => { this.loading.set(false); this.error.set(err.message); },
    });
  }
}
