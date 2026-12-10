import { Component, inject, signal, computed, OnInit } from '@angular/core';

import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';

import { Router } from '@angular/router';

import { toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '../../../core/services/auth.service';
import { LeaveTypeService } from '../../../core/services/leave-type.service';
import { LeaveService } from '../../../core/services/leave.service';
import { LeaveBalanceService } from '../../../core/services/leave-balance.service';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-apply-leave',
  standalone: true,
  imports: [ReactiveFormsModule, NavbarComponent],
  templateUrl: './apply-leave.component.html',
  styleUrl: './apply-leave.component.css',
})
export class ApplyLeaveComponent implements OnInit {
  leaveTypeService = inject(LeaveTypeService);
  balanceService = inject(LeaveBalanceService);

  private leaveService = inject(LeaveService);

  private authService = inject(AuthService);

  private router = inject(Router);

  // Loading and error signals

  loading = signal(false);

  leaveTypesLoading = signal(false);

  balanceLoading = signal(true);

  errorMessage = signal('');

  leaveTypeError = signal('');

  balanceError = signal('');

  // Reactive Form

  leaveForm = new FormGroup({
    leaveTypeId: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    startDate: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    endDate: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    reason: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  // Convert form control changes into signals

  selectedLeaveTypeId = toSignal(
    this.leaveForm.controls.leaveTypeId.valueChanges,
    {
      initialValue: this.leaveForm.controls.leaveTypeId.value,
    },
  );

  selectedStartDate = toSignal(this.leaveForm.controls.startDate.valueChanges, {
    initialValue: this.leaveForm.controls.startDate.value,
  });

  selectedEndDate = toSignal(this.leaveForm.controls.endDate.valueChanges, {
    initialValue: this.leaveForm.controls.endDate.value,
  });

  // Get selected leave type balance

  selectedBalance = computed(() => {
    return this.balanceService
      .balances()
      .find(
        (balance) => balance.leaveTypeId._id === this.selectedLeaveTypeId(),
      );
  });

  // Calculate available days after approved and pending leaves

  availableDays = computed(() => {
    return Math.max(0, this.selectedBalance()?.applicableDays ?? 0);
  });

  // Calculate requested leave days

  requestedDays = computed(() => {
    const startDate = this.selectedStartDate();

    const endDate = this.selectedEndDate();

    if (!startDate || !endDate) {
      return 0;
    }

    const start = new Date(startDate);

    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) {
      return 0;
    }

    return (
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );
  });

  // Minimum selectable start date

  minStartDate = computed(() => {
    const balance = this.selectedBalance();

    return balance ? `${balance.year}-01-01` : '';
  });

  // Maximum selectable start date

  maxStartDate = computed(() => {
    const balance = this.selectedBalance();

    return balance ? `${balance.year}-12-31` : '';
  });

  // Calculate maximum selectable end date

  maxEndDate = computed(() => {
    const startDate = this.selectedStartDate();

    const availableDays = this.availableDays();

    const balance = this.selectedBalance();

    if (!startDate || availableDays <= 0 || !balance) {
      return '';
    }

    const date = new Date(startDate);

    if (isNaN(date.getTime()) || date.getUTCFullYear() !== balance.year) {
      return '';
    }

    date.setUTCDate(date.getUTCDate() + availableDays - 1);

    // Prevent selecting dates beyond the balance year

    const yearEnd = new Date(Date.UTC(balance.year, 11, 31));

    if (date > yearEnd) {
      return yearEnd.toISOString().slice(0, 10);
    }

    return date.toISOString().slice(0, 10);
  });

  // Check if selected date range is valid

  isDateRangeValid = computed(() => {
    const start = this.selectedStartDate();

    const end = this.selectedEndDate();

    return (
      !!start &&
      !!end &&
      !!this.maxEndDate() &&
      start >= this.minStartDate() &&
      start <= this.maxStartDate() &&
      end >= start &&
      end <= this.maxEndDate() &&
      this.requestedDays() > 0 &&
      this.requestedDays() <= this.availableDays()
    );
  });

  // Remaining balance after current request

  remainingDays = computed(() => {
    return Math.max(0, this.availableDays() - this.requestedDays());
  });

  // Initialize component

  ngOnInit(): void {
    this.loadLeaveTypes();

    this.loadBalances();
  }

  // Load leave types

  loadLeaveTypes(): void {
    this.leaveTypesLoading.set(true);

    this.leaveTypeError.set('');

    this.leaveTypeService.getLeaveTypes().subscribe({
      next: () => {
        this.leaveTypesLoading.set(false);
      },

      error: () => {
        this.leaveTypesLoading.set(false);

        this.leaveTypeError.set('Failed to load leave types');
      },
    });
  }

  // Load employee leave balances

  loadBalances(): void {
    this.balanceLoading.set(true);

    this.balanceError.set('');

    this.balanceService.getBalances().subscribe({
      next: () => {
        this.balanceLoading.set(false);
      },

      error: (error) => {
        this.balanceLoading.set(false);

        console.error('Leave balance API error:', error);

        this.balanceError.set(
          error.error?.message || 'Failed to load leave balances',
        );
      },
    });
  }

  // Reset dates when leave type changes

  onLeaveTypeChange(): void {
    this.leaveForm.controls.startDate.reset();

    this.leaveForm.controls.endDate.reset();

    this.errorMessage.set('');
  }

  // Reset end date when start date changes

  onStartDateChange(): void {
    this.leaveForm.controls.endDate.reset();

    this.errorMessage.set('');
  }

  // Submit leave application

  onSubmit(): void {
    this.errorMessage.set('');

    if (this.loading() || this.leaveTypesLoading() || this.balanceLoading()) {
      return;
    }

    if (this.leaveTypeError() || this.balanceError()) {
      this.errorMessage.set('Unable to load leave information. Please retry.');

      return;
    }

    // Validate required fields

    if (this.leaveForm.invalid) {
      this.leaveForm.markAllAsTouched();

      this.errorMessage.set('Please complete all required fields');

      return;
    }

    const leaveData = this.leaveForm.getRawValue();

    // Validate end date

    if (leaveData.endDate < leaveData.startDate) {
      this.errorMessage.set('End date cannot be before start date');

      return;
    }

    // Check selected leave balance

    if (!this.selectedBalance()) {
      this.errorMessage.set('Leave balance is unavailable for this leave type');

      return;
    }

    // Prevent applications when balance is exhausted

    if (this.availableDays() <= 0) {
      this.errorMessage.set('You have no available days for this leave type');

      return;
    }

    // Prevent requests exceeding the available balance

    if (this.requestedDays() > this.availableDays()) {
      this.errorMessage.set(
        `Insufficient leave balance. Only ${this.availableDays()} day(s) available.`,
      );

      return;
    }

    // Validate complete date range

    if (!this.isDateRangeValid()) {
      this.errorMessage.set(
        'Please select a valid date range within your available leave balance and balance year',
      );

      return;
    }

    // Validate reason

    if (!leaveData.reason.trim()) {
      this.errorMessage.set('Leave reason is required');

      return;
    }

    this.loading.set(true);

    // Submit leave request

    this.leaveService
      .applyLeave({
        ...leaveData,
        reason: leaveData.reason.trim(),
      })
      .subscribe({
        next: () => {
          this.loading.set(false);

          if (this.authService.role() === 'Manager') {
            this.router.navigate(['/manager/my-leaves']);
          } else {
            this.router.navigate(['/employee/my-leaves']);
          }
        },

        error: (error) => {
          this.loading.set(false);

          this.errorMessage.set(
            error.error?.message || 'Failed to apply leave',
          );
        },
      });
  }
}
