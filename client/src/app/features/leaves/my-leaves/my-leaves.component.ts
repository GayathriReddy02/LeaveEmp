import { Component, inject, signal, OnInit } from '@angular/core';

import { DatePipe } from '@angular/common';

import { finalize } from 'rxjs';

import { LeaveService } from '../../../core/services/leave.service';

import { LeaveTypeService } from '../../../core/services/leave-type.service';

import { Leave } from '../../../core/models/leave.model';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LeaveDetailsComponent } from '../../../shared/components/leave-details/leave-details.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import {
  PaginationComponent,
  createPagination,
} from '../../../shared/components/pagination/pagination.component';
@Component({
  selector: 'app-my-leaves',
  standalone: true,
  imports: [
    NavbarComponent,
    DatePipe,
    StatusBadgeComponent,
    ConfirmDialogComponent,
    LeaveDetailsComponent,
    PaginationComponent,
  ],
  templateUrl: './my-leaves.component.html',
  styleUrl: './my-leaves.component.css',
})
export class MyLeavesComponent implements OnInit {
  leaveService = inject(LeaveService);

  private leaveTypeService = inject(LeaveTypeService);

  loading = signal(false);

  cancellingId = signal<string | null>(null);

  errorMessage = signal('');

  successMessage = signal('');

  showDialog = signal(false);

  selectedLeave = signal<Leave | null>(null);
  pagination = createPagination(this.leaveService.leaves, 5);

  ngOnInit(): void {
    this.loadLeaves();

    this.leaveTypeService.getLeaveTypes().subscribe({
      error: () => {
        this.errorMessage.set('Failed to load leave types');
      },
    });
  }

  loadLeaves(): void {
    this.loading.set(true);

    this.errorMessage.set('');

    this.leaveService.clearLeaves();

    this.leaveService
      .getMyLeaves()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to load leaves',
          );
        },
      });
  }

  getLeaveTypeName(leave: Leave): string {
    if (leave.leaveTypeId && typeof leave.leaveTypeId === 'object') {
      return leave.leaveTypeId.name;
    }

    const type = this.leaveTypeService
      .leaveTypes()
      .find((item) => item._id === leave.leaveTypeId);

    return type?.name ?? 'Unavailable';
  }

  cancelLeave(leave: Leave): void {
    if (leave.status !== 'Pending' || this.cancellingId() !== null) {
      return;
    }

    this.errorMessage.set('');

    this.successMessage.set('');

    this.cancellingId.set(leave._id);

    this.leaveService
      .updateLeaveStatus(leave._id, { status: 'Cancelled' })
      .pipe(finalize(() => this.cancellingId.set(null)))
      .subscribe({
        next: () => {
          this.successMessage.set('Leave cancelled successfully');
        },

        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to cancel leave',
          );
        },
      });
  }
  openDialog(leave: Leave): void {
    if (leave.status !== 'Pending' || this.cancellingId() !== null) {
      return;
    }

    this.selectedLeave.set(leave);

    this.showDialog.set(true);
  }

  closeDialog(): void {
    this.showDialog.set(false);

    this.selectedLeave.set(null);
  }

  confirmCancel(): void {
    const leave = this.selectedLeave();

    this.closeDialog();

    if (leave) {
      this.cancelLeave(leave);
    }
  }

  viewingLeave = signal<Leave | null>(null);

  viewDetails(leave: Leave): void {
    const employeeId = leave.employeeId;

    this.viewingLeave.set({
      ...leave,

      employeeId:
        typeof employeeId === 'string'
          ? {
              _id: employeeId,
              name: 'My Account',
              email: '',
            }
          : employeeId,

      leaveTypeId:
        typeof leave.leaveTypeId === 'string'
          ? {
              _id: leave.leaveTypeId,
              name: this.getLeaveTypeName(leave),
            }
          : leave.leaveTypeId,
    });
  }

  closeDetails(): void {
    this.viewingLeave.set(null);
  }
}
