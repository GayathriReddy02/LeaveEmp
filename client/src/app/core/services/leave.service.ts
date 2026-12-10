import { Injectable, inject, signal, computed } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable, tap } from 'rxjs';

import {
  Leave,
  ApplyLeaveRequest,
  LeaveResponse,
  LeavesResponse,
  UpdateLeaveStatusRequest,
} from '../models/leave.model';

@Injectable({
  providedIn: 'root',
})
export class LeaveService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/leaves';

  private leaveState = signal<Leave[]>([]);

  leaves = this.leaveState.asReadonly();

  private teamLeaveState = signal<Leave[]>([]);

  teamLeaves = this.teamLeaveState.asReadonly();

  pendingLeaves = computed(() =>
    this.leaves().filter((leave) => leave.status === 'Pending'),
  );

  approvedLeaves = computed(() =>
    this.leaves().filter((leave) => leave.status === 'Approved'),
  );

  rejectedLeaves = computed(() =>
    this.leaves().filter((leave) => leave.status === 'Rejected'),
  );

  cancelledLeaves = computed(() =>
    this.leaves().filter((leave) => leave.status === 'Cancelled'),
  );

  pendingTeamLeaves = computed(() =>
    this.teamLeaves().filter((leave) => leave.status === 'Pending'),
  );

  approvedTeamLeaves = computed(() =>
    this.teamLeaves().filter((leave) => leave.status === 'Approved'),
  );

  rejectedTeamLeaves = computed(() =>
    this.teamLeaves().filter((leave) => leave.status === 'Rejected'),
  );

  applyLeave(data: {
    leaveTypeId: string;
    startDate: string;
    endDate: string;
    reason: string;
  }) {
    return this.http.post('http://localhost:5000/api/leaves', data);
  }

  getMyLeaves(): Observable<LeavesResponse> {
    return this.http.get<LeavesResponse>(this.apiUrl).pipe(
      tap((response) => {
        this.leaveState.set(response.leaves);
      }),
    );
  }

  getTeamLeaves(): Observable<LeavesResponse> {
    return this.http.get<LeavesResponse>(`${this.apiUrl}/team`).pipe(
      tap((response) => {
        this.teamLeaveState.set(response.leaves);
      }),
    );
  }

  updateLeaveStatus(
    id: string,
    data: UpdateLeaveStatusRequest,
  ): Observable<LeaveResponse> {
    return this.http
      .patch<LeaveResponse>(`${this.apiUrl}/${id}/status`, data)
      .pipe(
        tap((response) => {
          this.leaveState.update((leaves) =>
            leaves.map((leave) =>
              leave._id === id
                ? { ...leave, status: response.leave.status }
                : leave,
            ),
          );

          this.teamLeaveState.update((leaves) =>
            leaves.map((leave) =>
              leave._id === id
                ? { ...leave, status: response.leave.status }
                : leave,
            ),
          );
        }),
      );
  }

  clearTeamLeaves(): void {
    this.teamLeaveState.set([]);
  }

  clearLeaves(): void {
    this.leaveState.set([]);

    this.teamLeaveState.set([]);
  }
}
