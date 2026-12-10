import { Injectable, inject, signal, computed } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable, tap, switchMap, map } from 'rxjs';

import { User } from '../models/user.model';

import {
  CreateUserRequest,
  CreateUserResponse,
  UpdateUserRequest,
  UsersResponse,
  UserResponse,
} from '../models/user-request.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/users';

  // Employee state

  private userState = signal<User[]>([]);

  users = this.userState.asReadonly();

  // Computed signals

  employees = computed(() =>
    this.users().filter((user) => user.role === 'Employee'),
  );

  managers = computed(() =>
    this.users().filter((user) => user.role === 'Manager'),
  );

  activeManagers = computed(() =>
    this.managers().filter((user) => user.isActive === true),
  );

  activeUsers = computed(() =>
    this.users().filter((user) => user.isActive === true),
  );

  totalUsers = computed(() => this.users().length);

  totalEmployees = computed(() => this.employees().length);

  totalManagers = computed(() => this.managers().length);

  totalActiveUsers = computed(() => this.activeUsers().length);

  // Get all users

  getUsers(): Observable<UsersResponse> {
    return this.http.get<UsersResponse>(this.apiUrl).pipe(
      tap((response) => {
        this.userState.set(response.users);
      }),
    );
  }

  // Create user without password

  createUser(data: CreateUserRequest): Observable<CreateUserResponse> {
    return this.http.post<CreateUserResponse>(this.apiUrl, data);
  }

  // Update user

  updateUser(id: string, data: UpdateUserRequest): Observable<UserResponse> {
    return this.http
      .patch<UserResponse>(`${this.apiUrl}/${id}`, data)
      .pipe(switchMap((response) => this.getUsers().pipe(map(() => response))));
  }

  // Clear employee state

  clearUsers(): void {
    this.userState.set([]);
  }
}
