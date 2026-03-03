import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'daysUntil', standalone: true, pure: true })
export class DaysUntilPipe implements PipeTransform {
  transform(dateStr: string): string {
    if (!dateStr) return '';
    const now = new Date();
    const due = new Date(dateStr);
    const days = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (days < 0) return `${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} overdue`;
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return `${days} days remaining`;
  }
}
