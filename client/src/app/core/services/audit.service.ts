import { Injectable, inject, signal } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { tap } from 'rxjs';

import { AuditLog, AuditLogsResponse } from '../models/audit-log.model';

@Injectable({
  providedIn: 'root',
})
export class AuditService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5000/api/audit-logs';

  private auditState = signal<AuditLog[]>([]);

  readonly logs = this.auditState.asReadonly();

  getAuditLogs() {
    return this.http.get<AuditLogsResponse>(this.apiUrl).pipe(
      tap((response) => {
        this.auditState.set(response.logs);
      }),
    );
  }

  clearLogs(): void {
    this.auditState.set([]);
  }
}
