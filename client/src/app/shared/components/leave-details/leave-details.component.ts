import {
  Component,
  Input,
  output,
  OnInit,
  OnChanges,
  AfterViewInit,
  OnDestroy,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';

import { DatePipe } from '@angular/common';

import { Leave } from '../../../core/models/leave.model';

import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'app-leave-details',
  standalone: true,
  imports: [DatePipe, StatusBadgeComponent],
  templateUrl: './leave-details.component.html',
  styleUrl: './leave-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeaveDetailsComponent
  implements OnInit, OnChanges, AfterViewInit, OnDestroy
{
  @Input({ required: true }) leave!: Leave;

  closed = output<void>();

  ngOnChanges(changes: SimpleChanges): void {
    console.log('ngOnChanges called', changes);
  }

  ngOnInit(): void {
    console.log('ngOnInit called');
  }

  ngAfterViewInit(): void {
    console.log('ngAfterViewInit called');
  }

  ngOnDestroy(): void {
    console.log('ngOnDestroy called');
  }

  getEmployeeName(): string {
    if (this.leave.employeeId && typeof this.leave.employeeId === 'object') {
      return this.leave.employeeId.name;
    }

    return 'Not Available';
  }

  getLeaveTypeName(): string {
    if (this.leave.leaveTypeId && typeof this.leave.leaveTypeId === 'object') {
      return this.leave.leaveTypeId.name;
    }

    return 'Not Available';
  }

  close(): void {
    this.closed.emit();
  }
}
