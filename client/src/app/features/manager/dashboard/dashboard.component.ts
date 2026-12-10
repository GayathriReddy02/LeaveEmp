import { Component, inject, signal, OnInit } from '@angular/core';

import { finalize } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { LeaveService } from '../../../core/services/leave.service';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class ManagerDashboardComponent implements OnInit {
  authService = inject(AuthService);

  leaveService = inject(LeaveService);

  loading = signal(false);

  errorMessage = signal('');

  ngOnInit(): void {
    this.loadTeamLeaves();
  }

  loadTeamLeaves(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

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
}
