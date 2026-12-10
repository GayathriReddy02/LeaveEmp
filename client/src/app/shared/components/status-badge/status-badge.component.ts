import {
  Component,
  input,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  status = input.required<string | boolean>();

  statusClass = computed(() => {
    const value = this.status();

    if (typeof value === 'boolean') {
      return value ? 'active' : 'inactive';
    }

    return value.trim().toLowerCase();
  });

  statusLabel = computed(() => {
    const value = this.statusClass();

    return value.charAt(0).toUpperCase() + value.slice(1);
  });
}
