import { Component, OnDestroy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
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
      padding: 1.5rem 2rem; width: 100%; max-width: 580px;
      box-shadow: 0 12px 40px rgba(124,58,237,0.18);
    }
    .auth-header { text-align: center; margin-bottom: 1.1rem; }
    .auth-logo { font-size: 1.8rem; margin-bottom: 0.2rem; }
    .auth-header h1 { font-family: 'Fraunces', serif; font-size: 1.4rem; color: #1e1b4b; margin-bottom: 0.1rem; }
    .auth-header p { color: #6b7280; font-size: 0.82rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.2rem; margin-bottom: 0.75rem; }
    .form-group label { font-size: 0.8rem; font-weight: 600; color: #1e1b4b; }
    .optional-label { font-weight: 400; color: #9ca3af; }
    .form-input {
      padding: 0.5rem 0.75rem; font-size: 0.875rem;
      border: 1.5px solid #e5e7eb; border-radius: 10px;
      font-family: 'DM Sans', sans-serif; color: #374151;
      background: white; outline: none; width: 100%;
      transition: border-color 0.15s;
    }
    .form-input:focus { border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,0.1); }
    .form-input.error { border-color: #ef4444; }
    .field-error { font-size: 0.71rem; color: #ef4444; }
    .alert-error {
      font-size: 0.82rem; padding: 0.55rem 0.9rem; margin-bottom: 0.65rem;
      background: #fee2e2; border: 1px solid #fca5a5; color: #991b1b; border-radius: 10px;
    }
    .btn-primary {
      width: 100%; padding: 0.55rem 1rem; margin-top: 0.1rem;
      font-size: 0.9rem; background: #7c3aed; color: white; border: none;
      border-radius: 10px; cursor: pointer; font-weight: 600;
      font-family: 'DM Sans', sans-serif; transition: background 0.15s;
      display: flex; align-items: center; justify-content: center;
    }
    .btn-primary:hover { background: #6d28d9; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .auth-footer { text-align: center; margin-top: 0.9rem; color: #6b7280; font-size: 0.875rem; }
    .auth-footer a { color: #7c3aed; text-decoration: none; font-weight: 600; }
  `]
})
export class RegisterComponent implements OnDestroy {
  username = '';
  password = '';
  email = '';
  fullName = '';
  errorMsg = '';
  phone = '';
  address = '';
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(form: NgForm): void {
    if (form.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    this.auth.register({
      username: this.username,
      email: this.email,
      password: this.password,
      fullName: this.fullName,
      phone: this.phone,
      address: this.address
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => this.router.navigate(['/books']),
      error: (err) => {
        this.errorMsg = err?.error?.error || 'Registration failed.';
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
