import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { LeaveService } from '../../../core/services/leave.service';
import { LeaveBalanceService } from '../../../core/services/leave-balance.service';
import { AuditService } from '../../../core/services/audit.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  authService = inject(AuthService);
  private auditService = inject(AuditService);
  private userService = inject(UserService);

  private router = inject(Router);
  private leaveService = inject(LeaveService);
  private balanceService = inject(LeaveBalanceService);

  logout(): void {
    this.balanceService.clearBalances();

    this.leaveService.clearLeaves();

    this.userService.clearUsers();

    this.authService.logout();
    this.auditService.clearLogs();

    this.router.navigate(['/login']);
  }
}
