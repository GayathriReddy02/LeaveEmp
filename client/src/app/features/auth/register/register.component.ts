import { Component, inject, signal } from '@angular/core';

import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';

import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

import { RegisterRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private authService = inject(AuthService);

  private router = inject(Router);

  loading = signal(false);

  errorMessage = signal('');

  registerForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),

    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  onSubmit(): void {
    if (this.loading()) {
      return;
    }

    this.errorMessage.set('');

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const data = this.registerForm.getRawValue();

    // Validate passwords
    if (data.password !== data.confirmPassword) {
      this.errorMessage.set('Passwords do not match');
      return;
    }

    const registerData: RegisterRequest = {
      email: data.email.trim().toLowerCase(),
      password: data.password,
      confirmPassword: data.confirmPassword,
    };

    this.loading.set(true);

    // Call backend registration API
    this.authService.register(registerData).subscribe({
      next: () => {
        this.loading.set(false);

        // Redirect to login after successful registration
        this.router.navigate(['/login']);
      },

      error: (error) => {
        this.loading.set(false);

        this.errorMessage.set(error.error?.message || 'Registration failed');
      },
    });
  }
}
