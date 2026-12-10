import { Component, inject, signal, computed, OnInit } from '@angular/core';

import { DatePipe } from '@angular/common';

import { ReactiveFormsModule, FormControl } from '@angular/forms';

import { toSignal } from '@angular/core/rxjs-interop';

import { finalize } from 'rxjs';

import { AuditService } from '../../../core/services/audit.service';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import {
  PaginationComponent,
  createPagination,
} from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    NavbarComponent,
    PaginationComponent,
  ],
  templateUrl: './audit-logs.component.html',
  styleUrl: './audit-logs.component.css',
})
export class AuditLogsComponent implements OnInit {
  auditService = inject(AuditService);

  loading = signal(false);

  errorMessage = signal('');

  searchControl = new FormControl('', {
    nonNullable: true,
  });

  searchTerm = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  filteredLogs = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();

    return this.auditService.logs().filter((log) => {
      return [log.performedByName, log.role, log.action, log.module].some(
        (value) => value.toLowerCase().includes(search),
      );
    });
  });

  pagination = createPagination(this.filteredLogs, 5);

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    if (this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set('');
    this.auditService.clearLogs();

    this.auditService
      .getAuditLogs()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to load audit logs',
          );
        },
      });
  }
}
