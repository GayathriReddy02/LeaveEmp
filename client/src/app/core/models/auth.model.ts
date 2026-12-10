import { User } from './user.model';

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
}
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  user: User;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface CurrentUserResponse {
  user: User;
}
