import { Component, inject, signal, computed, OnInit } from '@angular/core';

import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';

import { Router, RouterLink, ActivatedRoute } from '@angular/router';

import { finalize } from 'rxjs';

import { UserService } from '../../../core/services/user.service';

import {
  CreateUserRequest,
  UpdateUserRequest,
} from '../../../core/models/user-request.model';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NavbarComponent],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.css',
})
export class UserFormComponent implements OnInit {
  userService = inject(UserService);

  private router = inject(Router);

  private route = inject(ActivatedRoute);

  // State management

  userId = signal<string | null>(null);

  isEditMode = computed(() => this.userId() !== null);

  loading = signal(false);

  saving = signal(false);

  errorMessage = signal('');

  userFound = signal(false);

  // Reporting managers

  availableManagers = computed(() =>
    this.userService
      .activeManagers()
      .filter((manager) => manager._id !== this.userId()),
  );

  // Common reactive form

  employeeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),

    role: new FormControl<'Employee' | 'Manager'>('Employee', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    managerId: new FormControl<string | null>(null),

    isActive: new FormControl(true, {
      nonNullable: true,
    }),
  });

  // Component initialization

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    this.userId.set(id);

    this.loadFormData();
  }

  // Load users and reporting managers

  loadFormData(): void {
    if (this.loading() || this.saving()) {
      return;
    }

    this.loading.set(true);

    this.errorMessage.set('');

    this.userFound.set(false);

    this.userService
      .getUsers()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          // Add mode

          if (!this.isEditMode()) {
            this.userFound.set(true);
            return;
          }

          // Edit mode

          const user = response.users.find(
            (item) => item._id === this.userId(),
          );

          if (!user || user.role === 'Admin') {
            this.errorMessage.set('User not found or cannot be edited');

            return;
          }

          // Handle populated and non-populated managerId

          const managerId =
            typeof user.managerId === 'object'
              ? (user.managerId?._id ?? null)
              : (user.managerId ?? null);

          // Populate existing user details

          this.employeeForm.patchValue({
            name: user.name,
            email: user.email,
            role: user.role,
            managerId: managerId,
            isActive: user.isActive ?? true,
          });

          this.userFound.set(true);
        },

        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to load user details and managers',
          );
        },
      });
  }

  // Common submit method

  onSubmit(): void {
    if (this.saving() || this.loading() || !this.userFound()) {
      return;
    }

    this.errorMessage.set('');

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const data = this.employeeForm.getRawValue();

    if (!data.name.trim()) {
      this.errorMessage.set('Full name is required');
      return;
    }

    const userData: CreateUserRequest = {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      managerId: data.managerId || null,
    };

    const id = this.userId();

    const updateData: UpdateUserRequest = {
      ...userData,
      isActive: data.isActive,
    };

    this.saving.set(true);

    // Select the API based on the current mode

    const request$ =
      id !== null
        ? this.userService.updateUser(id, updateData)
        : this.userService.createUser(userData);

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.router.navigate(['/admin/employees']);
      },

      error: (error) => {
        this.errorMessage.set(
          error.error?.message ||
            (this.isEditMode()
              ? 'Failed to update user'
              : 'Unable to create employee'),
        );
      },
    });
  }
}
