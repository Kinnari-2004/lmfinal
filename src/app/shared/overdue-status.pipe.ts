import { Pipe, PipeTransform } from '@angular/core';
import { Issue } from '../models/issue.model';

@Pipe({ name: 'overdueStatus', standalone: true, pure: true })
export class OverdueStatusPipe implements PipeTransform {
  transform(issue: Issue): string {
    if (!issue) return '';
    switch (issue.status) {
      case 'overdue':  return 'Overdue';
      case 'returned': return 'Returned';
      case 'issued':   return 'Active';
      default:         return issue.status;
    }
  }
}
