import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import {
  LeaveType,
  CreateLeaveTypeRequest,
  UpdateLeaveTypeRequest,
  LeaveTypeResponse,
  LeaveTypesResponse,
} from '../models/leave-type.model';

@Injectable({
  providedIn: 'root',
})
export class LeaveTypeService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/leave-types';

  private leaveTypeState = signal<LeaveType[]>([]);

  leaveTypes = this.leaveTypeState.asReadonly();

  activeLeaveTypes = computed(() =>
    this.leaveTypes().filter((type) => type.isActive),
  );

  getLeaveTypes(): Observable<LeaveTypesResponse> {
    return this.http.get<LeaveTypesResponse>(this.apiUrl).pipe(
      tap((response) => {
        this.leaveTypeState.set(response.leaveTypes);
      }),
    );
  }

  createLeaveType(data: CreateLeaveTypeRequest): Observable<LeaveTypeResponse> {
    return this.http.post<LeaveTypeResponse>(this.apiUrl, data).pipe(
      tap((response) => {
        this.leaveTypeState.update((types) => [...types, response.leaveType]);
      }),
    );
  }

  updateLeaveType(
    id: string,
    data: UpdateLeaveTypeRequest,
  ): Observable<LeaveTypeResponse> {
    return this.http
      .patch<LeaveTypeResponse>(`${this.apiUrl}/${id}`, data)
      .pipe(
        tap((response) => {
          this.leaveTypeState.update((types) =>
            types.map((type) => (type._id === id ? response.leaveType : type)),
          );
        }),
      );
  }
}
