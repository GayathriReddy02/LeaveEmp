export type Role = 'Employee' | 'Manager' | 'Admin';

export interface ManagerInfo {
  _id: string;
  name: string;
  email: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  managerId?: string | ManagerInfo | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  isRegistered?: boolean;
}
