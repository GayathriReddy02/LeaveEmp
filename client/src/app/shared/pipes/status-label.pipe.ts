import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusLabel',
  standalone: true,
})
export class StatusLabelPipe implements PipeTransform {
  transform(value: string | boolean): string {
    if (typeof value === 'boolean') {
      return value ? 'Active' : 'Inactive';
    }

    const status = value.trim().toLowerCase();

    return status.charAt(0).toUpperCase() + status.slice(1);
  }
}
