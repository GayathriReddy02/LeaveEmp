export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface LeaveTypeInfo {
  _id: string;
  name: string;
}

export interface EmployeeInfo {
  _id: string;
  name: string;
  email: string;
}

export interface Leave {
  _id: string;
  employeeId: string | EmployeeInfo;
  leaveTypeId: string | LeaveTypeInfo;
  startDate: string;
  endDate: string;
  reason: string;
  totalDays: number;
  status: LeaveStatus;
  createdAt?: string;
}

export interface ApplyLeaveRequest {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveResponse {
  message: string;
  leave: Leave;
}

export interface LeavesResponse {
  message: string;
  leaves: Leave[];
}

export interface UpdateLeaveStatusRequest {
  status: 'Approved' | 'Rejected' | 'Cancelled';
}
