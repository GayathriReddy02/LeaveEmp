import { Component, inject, signal } from '@angular/core';

import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';

import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

import { LoginRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private authService = inject(AuthService);

  private router = inject(Router);

  loading = signal(false);

  errorMessage = signal('');

  loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  onLogin(): void {
    this.errorMessage.set('');

    if (this.loading()) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const loginData: LoginRequest = this.loginForm.getRawValue();

    this.loading.set(true);

    this.authService.login(loginData).subscribe({
      next: (response) => {
        this.loading.set(false);

        const role = response.user.role;

        if (role === 'Admin') {
          this.router.navigate(['/admin/dashboard']);
        } else if (role === 'Manager') {
          this.router.navigate(['/manager/dashboard']);
        } else {
          this.router.navigate(['/employee/dashboard']);
        }
      },

      error: (error) => {
        console.log('Login error:', error);
        console.log('Status:', error.status);
        console.log('Message:', error.message);

        this.loading.set(false);

        this.errorMessage.set(error.error?.message || 'Login failed');
      },
    });
  }
}
