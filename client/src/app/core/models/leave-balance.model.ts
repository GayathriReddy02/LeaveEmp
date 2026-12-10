export interface LeaveBalance {
  _id: string;

  employeeId: string;

  leaveTypeId: {
    _id: string;
    name: string;
  };

  year: number;

  allocatedDays: number;

  usedDays: number;

  pendingDays: number;

  availableDays: number;

  applicableDays: number;
}

export interface LeaveBalancesResponse {
  message: string;

  balances: LeaveBalance[];
}
