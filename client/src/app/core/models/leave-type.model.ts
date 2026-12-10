export interface LeaveType {
  _id: string;
  name: string;
  description: string;
  annualAllowance: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateLeaveTypeRequest {
  name: string;
  description: string;
  annualAllowance: number;
}

export interface UpdateLeaveTypeRequest {
  name?: string;
  description?: string;
  annualAllowance?: number;
  isActive?: boolean;
}

export interface LeaveTypeResponse {
  message: string;
  leaveType: LeaveType;
}

export interface LeaveTypesResponse {
  message: string;
  leaveTypes: LeaveType[];
}
