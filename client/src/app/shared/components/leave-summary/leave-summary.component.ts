import { Component, inject, ChangeDetectionStrategy } from '@angular/core';

import { LeaveService } from '../../../core/services/leave.service';

@Component({
  selector: 'app-leave-summary',
  standalone: true,
  imports: [],
  templateUrl: './leave-summary.component.html',
  styleUrl: './leave-summary.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeaveSummaryComponent {
  leaveService = inject(LeaveService);
}
