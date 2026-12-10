import {
  Component,
  inject,
  signal,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';

import { finalize } from 'rxjs';

import { LeaveBalanceService } from '../../../core/services/leave-balance.service';

import { LeaveTypeService } from '../../../core/services/leave-type.service';

import { LeaveBalance } from '../../../core/models/leave-balance.model';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-leave-balance',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './leave-balance.component.html',
  styleUrl: './leave-balance.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeaveBalanceComponent implements OnInit {
  balanceService = inject(LeaveBalanceService);

  private leaveTypeService = inject(LeaveTypeService);

  loading = signal(false);

  errorMessage = signal('');

  ngOnInit(): void {
    this.loadBalances();

    this.leaveTypeService.getLeaveTypes().subscribe({
      error: () => {
        this.errorMessage.set('Failed to load leave type names');
      },
    });
  }

  loadBalances(): void {
    this.loading.set(true);

    this.errorMessage.set('');

    this.balanceService.clearBalances();

    this.balanceService
      .getBalances()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to load leave balances',
          );
        },
      });
  }

  getLeaveTypeName(balance: LeaveBalance): string {
    return balance.leaveTypeId?.name ?? 'Unknown Leave Type';
  }

  getRemainingDays(balance: LeaveBalance): number {
    return balance.allocatedDays - balance.usedDays;
  }

  getUsedPercentage(balance: LeaveBalance): number {
    if (balance.allocatedDays === 0) {
      return 0;
    }

    return Math.min(100, (balance.usedDays / balance.allocatedDays) * 100);
  }
}
