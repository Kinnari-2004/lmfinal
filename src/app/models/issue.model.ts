export interface Issue {
  id:           number;
  bookId:       number;
  userId:       number;
  issueDate:    string;
  dueDate:      string;
  returnDate:   string | null;
  status:       'issued' | 'overdue' | 'returned';
  renewalCount: number;
  maxRenewals:  number;
  fineAmount:   number;
  finePaid:     boolean;
  issuedBy:     string;
  returnedTo:   string | null;
  book?: {
    id:     number;
    title:  string;
    isbn:   string;
  };
  user?: {
    id:       number;
    username: string;
    fullName: string;
  };
}

export function getDaysUntilDue(issue: Issue): number {
  const now = new Date();
  const due = new Date(issue.dueDate);
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function isOverdue(issue: Issue): boolean {
  return issue.status === 'overdue';
}
