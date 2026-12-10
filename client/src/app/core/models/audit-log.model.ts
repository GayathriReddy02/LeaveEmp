export interface AuditLog {
  _id: string;
  performedBy: string;
  performedByName: string;
  role: 'Admin' | 'Manager' | 'Employee';
  action: string;
  module: string;
  targetId: string | null;
  statusCode: number;
  createdAt: string;
}

export interface AuditLogsResponse {
  message: string;
  logs: AuditLog[];
}
