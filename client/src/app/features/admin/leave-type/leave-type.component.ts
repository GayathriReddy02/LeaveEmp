import { Component, inject, signal, OnInit } from '@angular/core';

import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';

import { finalize } from 'rxjs';

import { LeaveTypeService } from '../../../core/services/leave-type.service';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-leave-type',
  standalone: true,
  imports: [ReactiveFormsModule, NavbarComponent],
  templateUrl: './leave-type.component.html',
  styleUrl: './leave-type.component.css',
})
export class LeaveTypeComponent implements OnInit {
  leaveTypeService = inject(LeaveTypeService);

  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  showForm = signal(false);
  editingId = signal<string | null>(null);

  leaveTypeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    description: new FormControl('', {
      nonNullable: true,
    }),

    annualAllowance: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
  });

  ngOnInit(): void {
    this.loadLeaveTypes();
  }

  loadLeaveTypes(): void {
    this.leaveTypeService.getLeaveTypes().subscribe({
      error: () => {
        this.errorMessage.set('Failed to load leave types');
      },
    });
  }

  openCreateForm(): void {
    this.editingId.set(null);
    this.leaveTypeForm.reset();
    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  editLeaveType(leaveType: {
    _id: string;
    name: string;
    description?: string;
    annualAllowance: number;
  }): void {
    this.editingId.set(leaveType._id);

    this.leaveTypeForm.patchValue({
      name: leaveType.name,
      description: leaveType.description || '',
      annualAllowance: leaveType.annualAllowance,
    });

    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  closeForm(): void {
    if (this.loading()) return;

    this.showForm.set(false);
    this.editingId.set(null);
    this.leaveTypeForm.reset();
  }

  onSubmit(): void {
    if (this.loading()) return;

    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.leaveTypeForm.invalid) {
      this.leaveTypeForm.markAllAsTouched();
      this.errorMessage.set('Complete all required fields');
      return;
    }

    const data = this.leaveTypeForm.getRawValue();

    data.name = data.name.trim();
    data.description = data.description.trim();

    if (!data.name || !Number.isInteger(data.annualAllowance)) {
      this.errorMessage.set('Enter a valid name and allowance');
      return;
    }

    const id = this.editingId();

    const request$ = id
      ? this.leaveTypeService.updateLeaveType(id, data)
      : this.leaveTypeService.createLeaveType(data);

    this.loading.set(true);

    request$.pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => {
        this.successMessage.set(
          id
            ? 'Leave type updated successfully'
            : 'Leave type created successfully',
        );

        this.showForm.set(false);
        this.editingId.set(null);
        this.leaveTypeForm.reset();
        this.loadLeaveTypes();
      },

      error: (error) => {
        this.errorMessage.set(error.error?.message || 'Operation failed');
      },
    });
  }

  toggleStatus(leaveType: { _id: string; isActive: boolean }): void {
    if (this.loading()) return;

    this.errorMessage.set('');
    this.successMessage.set('');
    this.loading.set(true);

    this.leaveTypeService
      .updateLeaveType(leaveType._id, { isActive: !leaveType.isActive })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.successMessage.set('Leave type status updated');
          this.loadLeaveTypes();
        },

        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to update status',
          );
        },
      });
  }
}
