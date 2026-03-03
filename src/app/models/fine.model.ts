export interface FineItem {
  issueId:    number;
  bookTitle:  string;
  fineAmount: number;
  finePaid:   boolean;
  isLive?:    boolean;
}

export interface FinesResponse {
  totalFines:        number;
  paidFines:         number;
  unpaidFines:       number;
  unpaidIssuesCount: number;
  issuesWithFines:   FineItem[];
}

export interface PayFineResponse {
  message:        string;
  amountPaid:     number;
  remainingFines: number;
}

export interface FinePreview {
  issueId:         number;
  dueDate:         string;
  gracePeriodDays: number;
  overdueDays:     number;
  finePerDay:      number;
  calculatedFine:  number;
  maxFinePerBook:  number;
  isOverdue:       boolean;
  status:          string;
}
