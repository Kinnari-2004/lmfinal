import { Component, OnDestroy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styles: [`
    :host { display: contents; }
    .auth-page {
      height: calc(100vh - 64px);
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #f5f3ff 0%, white 100%);
      padding: 1rem; overflow: hidden;
    }
    .auth-card {
      background: white; border: 1px solid #ede9fe; border-radius: 16px;
      padding: 2.5rem; width: 100%; max-width: 420px;
      box-shadow: 0 12px 40px rgba(124,58,237,0.18);
    }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-logo { font-size: 3rem; margin-bottom: 0.75rem; }
    .auth-header h1 { font-family: 'Fraunces', serif; font-size: 1.75rem; color: #1e1b4b; margin-bottom: 0.25rem; }
    .auth-header p { color: #6b7280; }
    .auth-footer { text-align: center; margin-top: 1.5rem; color: #6b7280; font-size: 0.875rem; }
    .auth-footer a { color: #7c3aed; text-decoration: none; font-weight: 600; }
    .form-input.error { border-color: #ef4444; }
    .field-error { font-size: 0.71rem; color: #ef4444; }
    .alert-error {
      font-size: 0.82rem; padding: 0.55rem 0.9rem; margin-bottom: 0.65rem;
      background: #fee2e2; border: 1px solid #fca5a5; color: #991b1b; border-radius: 10px;
    }
  `]
})
export class LoginComponent implements OnDestroy {
  username = '';
  password = '';
  errorMsg = '';
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(form: NgForm): void {
    if (form.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    this.auth.login(this.username, this.password).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => this.router.navigate(['/books']),
      error: (err) => {
        this.errorMsg = err?.error?.error || 'Login failed. Please try again.';
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
