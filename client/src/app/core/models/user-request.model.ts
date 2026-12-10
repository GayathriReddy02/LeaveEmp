import { User } from './user.model';

export interface CreateUserRequest {
  name: string;
  email: string;
  role: 'Employee' | 'Manager';
  managerId: string | null;
}

export interface CreateUserResponse {
  message: string;
  user: User;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: 'Employee' | 'Manager';
  managerId?: string | null;
  isActive?: boolean;
}

export interface UserResponse {
  message: string;
  user: User;
}

export interface UsersResponse {
  message: string;
  users: User[];
}
