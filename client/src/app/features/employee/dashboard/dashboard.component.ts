import {
  Component,
  inject,
  signal,
  effect,
  OnInit,
  DestroyRef,
  ChangeDetectionStrategy,
} from '@angular/core';

import { finalize } from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from '../../../core/services/auth.service';

import { LeaveService } from '../../../core/services/leave.service';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

import { LeaveSummaryComponent } from '../../../shared/components/leave-summary/leave-summary.component';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [NavbarComponent, LeaveSummaryComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeDashboardComponent implements OnInit {
  authService = inject(AuthService);

  leaveService = inject(LeaveService);

  private destroyRef = inject(DestroyRef);

  loading = signal(false);

  errorMessage = signal('');

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);

    this.errorMessage.set('');

    this.leaveService
      .getMyLeaves()
      .pipe(
        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Failed to load dashboard',
          );
        },
      });
  }
}
