import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { FinesResponse, PayFineResponse, FinePreview } from '../models/fine.model';

export interface DashboardStats {
  books: { totalBooks: number; availableBooks: number; issuedBooks: number; uniqueTitles: number; utilizationRate: string; };
  users: { totalUsers: number; activeUsers: number; inactiveUsers: number; usersWithBooks: number; };
  issues: { totalIssued: number; activeIssues: number; overdueIssues: number; returnedIssues: number; overdueRate: string; };
  fines: { totalUnpaidFines: string; totalPaidFines: string; usersWithFines: number; };
}

export interface OverdueIssue {
  issueId: number;
  book: { id: number; title: string; isbn: string };
  user: { id: number; username: string; fullName: string; email: string };
  issueDate: string;
  dueDate: string;
  daysOverdue: number;
  currentFine: number;
  finePaid: boolean;
}

export interface FinesReportUser {
  userId: number;
  username: string;
  fullName: string;
  unpaidFines: number;
  paidFines: number;
  unpaidIssuesCount: number;
}

export interface FinesReport {
  summary: {
    totalUnpaidFines: number;
    totalPaidFines: number;
    usersWithUnpaidFines: number;
    totalUsersWithFines: number;
  };
  users: FinesReportUser[];
}

@Injectable({ providedIn: 'root' })
export class FineService {
  private readonly API = 'http://localhost:3001/api/fines';
  private readonly STATS_API = 'http://localhost:3001/api/stats';

  constructor(private http: HttpClient) { }

  /** GET /api/fines/user/:userId — fine summary for a user */
  getUserFines(userId: number): Observable<FinesResponse> {
    return this.http.get<FinesResponse>(`${this.API}/user/${userId}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** POST /api/fines/:issueId/pay — pay fine for a specific issue */
  payFine(issueId: number): Observable<PayFineResponse> {
    return this.http.post<PayFineResponse>(`${this.API}/${issueId}/pay`, {}).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** POST /api/fines/user/:userId/pay-all — pay all unpaid fines for a user */
  payAllFines(userId: number): Observable<PayFineResponse> {
    return this.http.post<PayFineResponse>(`${this.API}/user/${userId}/pay-all`, {}).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/fines/calculate/:issueId — preview current fine without paying */
  calculateFine(issueId: number): Observable<FinePreview> {
    return this.http.get<FinePreview>(`${this.API}/calculate/${issueId}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/fines/report — full fines report across all users (librarian only) */
  getFinesReport(): Observable<FinesReport> {
    return this.http.get<FinesReport>(`${this.API}/report`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/stats/dashboard — dashboard statistics (librarian only) */
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.STATS_API}/dashboard`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/stats/reports/overdue — overdue issues report (librarian only) */
  getOverdueReport(): Observable<{ summary: { totalOverdue: number; totalFinesAccrued: string; unpaidFinesCount: number }; overdueIssues: OverdueIssue[] }> {
    return this.http.get<{ summary: { totalOverdue: number; totalFinesAccrued: string; unpaidFinesCount: number }; overdueIssues: OverdueIssue[] }>(`${this.STATS_API}/reports/overdue`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/stats/reports/popular — most/least popular books (librarian only) */
  getPopularReport(): Observable<{ mostPopular: PopularBook[]; leastPopular: PopularBook[] }> {
    return this.http.get<{ mostPopular: PopularBook[]; leastPopular: PopularBook[] }>(`${this.STATS_API}/reports/popular`).pipe(
      catchError(err => throwError(() => err))
    );
  }
}

export interface PopularBook {
  id: number;
  title: string;
  category: string;
  timesIssued: number;
  currentlyIssued: number;
  availableCopies: number;
  totalCopies: number;
}
