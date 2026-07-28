import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthResponseDto } from '../../../core/models/auth.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="glass-card auth-card">
        <h2 class="auth-title">Create Account</h2>
        <p class="auth-subtitle">Join AI Test Case Generator</p>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" class="form-control" formControlName="fullName" placeholder="John Doe" />
            <div *ngIf="registerForm.get('fullName')?.touched && registerForm.get('fullName')?.invalid" class="text-error">
              Full Name is required
            </div>
          </div>

          <div class="form-group">
            <label>Email Address</label>
            <input type="email" class="form-control" formControlName="email" placeholder="john@example.com" />
            <div *ngIf="registerForm.get('email')?.touched && registerForm.get('email')?.invalid" class="text-error">
              Valid email is required
            </div>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" class="form-control" formControlName="password" placeholder="••••••••" />
            <div *ngIf="registerForm.get('password')?.touched && registerForm.get('password')?.invalid" class="text-error">
              Password must be at least 6 characters
            </div>
          </div>

          <div class="form-group">
            <label>Confirm Password</label>
            <input type="password" class="form-control" formControlName="confirmPassword" placeholder="••••••••" />
            <div *ngIf="registerForm.hasError('passwordMismatch') && registerForm.get('confirmPassword')?.touched" class="text-error">
              Passwords do not match
            </div>
          </div>

          <div *ngIf="error" class="text-error" style="margin-bottom: 1rem; text-align: center;">
            {{ error }}
          </div>

          <button type="submit" class="btn btn-primary btn-block" [disabled]="isLoading">
            {{ isLoading ? 'Creating account...' : 'Sign Up' }}
          </button>
        </form>

        <div class="auth-footer">
          Already have an account? <a routerLink="/auth/login">Login</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: #f1f5f9;
    }
    .auth-card {
      width: 100%;
      max-width: 450px;
    }
    .auth-title {
      margin: 0 0 0.5rem;
      font-size: 1.75rem;
      text-align: center;
      color: var(--text-primary);
    }
    .auth-subtitle {
      text-align: center;
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }
    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      color: var(--text-secondary);
    }
    .auth-footer a {
      color: var(--accent-primary);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }
    .auth-footer a:hover {
      color: #1d4ed8;
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { passwordMismatch: true };
  }

  onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    this.error = '';

    this.authService.register(this.registerForm.value).subscribe({
      next: (response: AuthResponseDto) => {
        // Store the token returned by registration before navigating
        if (response.success && response.token) {
          localStorage.setItem('token', response.token);
          if (response.user) {
            // Optionally store user profile
          }
          this.router.navigate(['/dashboard']);
        } else {
          // Backend returned success=false (e.g. email already exists)
          this.error = response.message || 'Registration failed.';
          this.isLoading = false;
        }
      },
      error: (err) => {
        this.error = err;
        this.isLoading = false;
      }
    });
  }
}
