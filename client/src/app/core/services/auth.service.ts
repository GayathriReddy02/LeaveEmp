import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { User } from '../models/user.model';

import {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  AuthSession,
  CurrentUserResponse,
} from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/auth';

  private storageKey = 'authSession';

  private session = signal<AuthSession | null>(this.loadSession());

  currentUser = computed(() => this.session()?.user ?? null);

  token = computed(() => this.session()?.token ?? null);

  role = computed(() => this.currentUser()?.role ?? null);

  isLoggedIn = computed(() => !!this.token());

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, data);
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((response) => {
        const authSession: AuthSession = {
          token: response.token,
          user: response.user,
        };

        this.saveSession(authSession);
      }),
    );
  }

  getCurrentUser(): Observable<CurrentUserResponse> {
    return this.http.get<CurrentUserResponse>(`${this.apiUrl}/me`);
  }

  updateCurrentUser(user: User): void {
    const currentSession = this.session();

    if (currentSession) {
      this.saveSession({
        ...currentSession,
        user,
      });
    }
  }

  private saveSession(authSession: AuthSession): void {
    localStorage.setItem(this.storageKey, JSON.stringify(authSession));

    this.session.set(authSession);
  }

  private loadSession(): AuthSession | null {
    const storedSession = localStorage.getItem(this.storageKey);

    if (!storedSession) {
      return null;
    }

    try {
      return JSON.parse(storedSession);
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);

    this.session.set(null);
  }
}
