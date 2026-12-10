import {
  Component,
  inject,
  signal,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';

import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';

import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent implements OnInit {
  authService = inject(AuthService);

  userService = inject(UserService);

  loading = signal(false);

  errorMessage = signal('');

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);

    this.errorMessage.set('');

    this.userService.getUsers().subscribe({
      next: () => {
        this.loading.set(false);
      },

      error: (error) => {
        this.loading.set(false);

        this.errorMessage.set(
          error.error?.message || 'Failed to load dashboard',
        );
      },
    });
  }
}
