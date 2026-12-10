import { Component, inject, signal, computed, OnInit } from '@angular/core';

import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { ReactiveFormsModule, FormControl } from '@angular/forms';

import { debounceTime, distinctUntilChanged, finalize, map, tap } from 'rxjs';

import { toSignal } from '@angular/core/rxjs-interop';

import { UserService } from '../../../core/services/user.service';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

import {
  PaginationComponent,
  createPagination,
} from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    NavbarComponent,
    RouterLink,
    DatePipe,
    ReactiveFormsModule,
    PaginationComponent,
  ],

  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.css',
})
export class EmployeeListComponent implements OnInit {
  userService = inject(UserService);

  loading = signal(false);

  errorMessage = signal('');

  // Sorting

  sortField = signal<'name' | 'email' | 'createdAt'>('name');

  sortDirection = signal<'asc' | 'desc'>('asc');

  // Search and filter controls

  searchControl = new FormControl('', {
    nonNullable: true,
  });

  roleControl = new FormControl('', {
    nonNullable: true,
  });

  statusControl = new FormControl('', {
    nonNullable: true,
  });

  // Search signal

  searchTerm = toSignal(
    this.searchControl.valueChanges.pipe(
      map((value) => value.trim().toLowerCase()),

      debounceTime(300),

      distinctUntilChanged(),

      tap(() => this.pagination.reset()),
    ),

    {
      initialValue: this.searchControl.value,
    },
  );

  // Role filter signal

  selectedRole = toSignal(
    this.roleControl.valueChanges.pipe(tap(() => this.pagination.reset())),

    {
      initialValue: this.roleControl.value,
    },
  );

  // Status filter signal

  selectedStatus = toSignal(
    this.statusControl.valueChanges.pipe(tap(() => this.pagination.reset())),

    {
      initialValue: this.statusControl.value,
    },
  );

  // Filtering

  filteredUsers = computed(() => {
    const search = this.searchTerm();

    const role = this.selectedRole();

    const status = this.selectedStatus();

    return this.userService.users().filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search);

      const matchesRole = role === '' || user.role === role;

      const matchesStatus =
        status === '' ||
        (status === 'active' && user.isActive === true) ||
        (status === 'inactive' && user.isActive === false);

      return matchesSearch && matchesRole && matchesStatus;
    });
  });

  // Sorting

  sortedUsers = computed(() => {
    const users = [...this.filteredUsers()];

    const field = this.sortField();

    const direction = this.sortDirection();

    return users.sort((a, b) => {
      let result: number;

      if (field === 'createdAt') {
        result =
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime();
      } else {
        result = a[field].localeCompare(b[field]);
      }

      return direction === 'asc' ? result : -result;
    });
  });

  // Shared pagination
  pagination = createPagination(this.sortedUsers, 5);

  // Initialize component

  ngOnInit(): void {
    this.loadUsers();
  }

  // Load employees

  loadUsers(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);

    this.errorMessage.set('');

    this.userService
      .getUsers()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        error: (error) => {
          this.errorMessage.set(error.error?.message || 'Failed to load users');
        },
      });
  }

  // Change sorting

  changeSort(field: 'name' | 'email' | 'createdAt'): void {
    if (this.sortField() === field) {
      this.sortDirection.update((direction) =>
        direction === 'asc' ? 'desc' : 'asc',
      );
    } else {
      this.sortField.set(field);

      this.sortDirection.set('asc');
    }

    this.pagination.reset();
  }

  // Get reporting manager name

  getManagerName(
    managerId: string | { name: string } | null | undefined,
  ): string {
    if (!managerId) {
      return 'Not Assigned';
    }

    if (typeof managerId === 'string') {
      return 'Manager details unavailable';
    }

    return managerId.name;
  }

  // Reset filters

  resetFilters(): void {
    this.searchControl.reset();

    this.roleControl.reset();

    this.statusControl.reset();

    this.pagination.reset();
  }
}
