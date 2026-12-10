import {
  Component,
  inject,
  signal,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';

import { DatePipe } from '@angular/common';

import { finalize } from 'rxjs';

import { LeaveService } from '../../../core/services/leave.service';

import { Leave } from '../../../core/models/leave.model';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LeaveDetailsComponent } from '../../../shared/components/leave-details/leave-details.component';
import { AuthService } from '../../../core/services/auth.service';
import {
  PaginationComponent,
  createPagination,
} from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-team-leaves',
  standalone: true,
  imports: [
    NavbarComponent,
    DatePipe,
    StatusBadgeComponent,
    ConfirmDialogComponent,
    LeaveDetailsComponent,
    PaginationComponent,
  ],
  templateUrl: './team-leaves.component.html',
  styleUrl: './team-leaves.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamLeavesComponent implements OnInit {
  leaveService = inject(LeaveService);
  authService = inject(AuthService);

  loading = signal(false);

  updatingId = signal<string | null>(null);

  errorMessage = signal('');

  successMessage = signal('');

  showDialog = signal(false);

  selectedLeave = signal<Leave | null>(null);

  selectedStatus = signal<'Approved' | 'Rejected'>('Approved');
  pagination = createPagination(this.leaveService.teamLeaves, 5);

  ngOnInit(): void {
    this.loadTeamLeaves();
  }

  loadTeamLeaves(): void {
    this.loading.set(true);

    this.errorMessage.set('');

    this.leaveService.clearTeamLeaves();

    this.leaveService
      .getTeamLeaves()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to load team leaves',
          );
        },
      });
  }

  getEmployeeName(leave: Leave): string {
    if (leave.employeeId && typeof leave.employeeId === 'object') {
      return leave.employeeId.name;
    }

    return 'Unknown Employee';
  }

  getEmployeeEmail(leave: Leave): string {
    if (leave.employeeId && typeof leave.employeeId === 'object') {
      return leave.employeeId.email;
    }

    return '';
  }

  getLeaveTypeName(leave: Leave): string {
    if (leave.leaveTypeId && typeof leave.leaveTypeId === 'object') {
      return leave.leaveTypeId.name;
    }

    return 'Unknown Leave Type';
  }

  updateStatus(leave: Leave, status: 'Approved' | 'Rejected'): void {
    if (leave.status !== 'Pending' || this.updatingId() !== null) {
      return;
    }

    this.errorMessage.set('');

    this.successMessage.set('');

    this.updatingId.set(leave._id);

    this.leaveService
      .updateLeaveStatus(leave._id, { status })
      .pipe(finalize(() => this.updatingId.set(null)))
      .subscribe({
        next: (response) => {
          this.successMessage.set(response.message);
        },

        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to update leave status',
          );
        },
      });
  }

  openDialog(leave: Leave, status: 'Approved' | 'Rejected'): void {
    if (leave.status !== 'Pending' || this.updatingId() !== null) {
      return;
    }

    this.selectedLeave.set(leave);

    this.selectedStatus.set(status);

    this.showDialog.set(true);
  }

  closeDialog(): void {
    this.showDialog.set(false);

    this.selectedLeave.set(null);
  }

  confirmAction(): void {
    const leave = this.selectedLeave();

    const status = this.selectedStatus();

    this.closeDialog();

    if (leave) {
      this.updateStatus(leave, status);
    }
  }

  viewingLeave = signal<Leave | null>(null);

  viewDetails(leave: Leave): void {
    this.viewingLeave.set(leave);
  }

  closeDetails(): void {
    this.viewingLeave.set(null);
  }
}
