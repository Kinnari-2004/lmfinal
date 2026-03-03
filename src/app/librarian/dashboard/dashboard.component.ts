import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { RouterLink } from '@angular/router';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { FineService, DashboardStats, OverdueIssue, FinesReport } from '../../my-books/fine.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, RouterLink, LoadingSpinnerComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Librarian Dashboard</h1>
        <p>Library overview and statistics</p>
      </div>

      @if (loading) { <app-loading-spinner /> }
      @else if (stats) {

        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card primary">
            <span class="stat-icon">📚</span>
            <div>
              <div class="stat-num">{{ stats.books.uniqueTitles }}</div>
              <div class="stat-label">Titles in Catalogue</div>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">📦</span>
            <div>
              <div class="stat-num">{{ stats.books.totalBooks }}</div>
              <div class="stat-label">Total Copies</div>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">✅</span>
            <div>
              <div class="stat-num">{{ stats.books.availableBooks }}</div>
              <div class="stat-label">Available Copies</div>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">👥</span>
            <div>
              <div class="stat-num">{{ stats.users.totalUsers }}</div>
              <div class="stat-label">Members</div>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">📖</span>
            <div>
              <div class="stat-num">{{ stats.issues.activeIssues }}</div>
              <div class="stat-label">Active Loans</div>
            </div>
          </div>
          <div class="stat-card warning">
            <span class="stat-icon">⚠️</span>
            <div>
              <div class="stat-num">{{ stats.issues.overdueIssues }}</div>
              <div class="stat-label">Overdue</div>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">💸</span>
            <div>
              <div class="stat-num">{{ stats.fines.totalUnpaidFines | currency }}</div>
              <div class="stat-label">Unpaid Fines</div>
            </div>
          </div>
          <div class="stat-card">
            <span class="stat-icon">💰</span>
            <div>
              <div class="stat-num">{{ stats.fines.totalPaidFines | currency }}</div>
              <div class="stat-label">Fines Collected</div>
            </div>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="quick-links">
          <a routerLink="/librarian/books" class="quick-link-card">
            <span>📚</span> Manage Books
          </a>
          <a routerLink="/librarian/users" class="quick-link-card">
            <span>👥</span> Manage Users
          </a>
        </div>

        <!-- Overdue Books Report from GET /api/stats/reports/overdue -->
        @if (overdueIssues.length > 0) {
          <section class="section-card">
            <div class="overdue-header">
              <div class="overdue-title-row">
                <span class="overdue-icon">🔴</span>
                <h2>Overdue Books</h2>
                <span class="overdue-count">{{ overdueIssues.length }}</span>
              </div>
              @if (overdueReport) {
                <span class="overdue-fines-total">
                  Total Fines Accrued: {{ overdueReport.summary.totalFinesAccrued | currency }}
                  · {{ overdueReport.summary.unpaidFinesCount }} unpaid
                </span>
              }
            </div>
            <div class="overdue-list">
              @for (issue of overdueIssues; track issue.issueId) {
                <div class="overdue-row">
                  <div class="overdue-stripe"></div>
                  <div class="overdue-book-info">
                    <strong>{{ issue.book.title }}</strong>
                    <span>{{ issue.book.isbn }}</span>
                  </div>
                  <div class="overdue-user-info">
                    <span class="overdue-user-name">{{ issue.user.fullName }}</span>
                    <span class="overdue-user-meta">{{ issue.user.email }}</span>
                  </div>
                  <div class="overdue-due-info">
                    <span class="overdue-due-date">Due {{ issue.dueDate | date:'MMM d, y' }}</span>
                    <span class="overdue-days-badge">{{ issue.daysOverdue }} days overdue</span>
                  </div>
                  <div class="overdue-fine">
                    <span class="overdue-fine-amount">{{ issue.currentFine | currency }}</span>
                    <span class="overdue-fine-label">{{ issue.finePaid ? '✓ Paid' : 'Unpaid' }}</span>
                  </div>
                </div>
              }
            </div>
          </section>
        }

        <!-- Fines Report from GET /api/fines/report -->
        @if (finesReport && finesReport.users.length > 0) {
          <section class="section-card">
            <div class="section-header">
              <h2>💰 Fines Report</h2>
              <span class="section-count">{{ finesReport.users.length }} users</span>
            </div>
            <div class="fines-report-summary">
              <div class="fines-report-stat">
                <span>Total Unpaid</span>
                <strong style="color: var(--danger)">{{ finesReport.summary.totalUnpaidFines | currency }}</strong>
              </div>
              <div class="fines-report-stat">
                <span>Total Collected</span>
                <strong style="color: var(--success)">{{ finesReport.summary.totalPaidFines | currency }}</strong>
              </div>
              <div class="fines-report-stat">
                <span>Users with Unpaid</span>
                <strong>{{ finesReport.summary.usersWithUnpaidFines }}</strong>
              </div>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Unpaid Fines</th>
                    <th>Paid Fines</th>
                    <th>Unpaid Issues</th>
                  </tr>
                </thead>
                <tbody>
                  @for (u of finesReport.users; track u.userId) {
                    <tr>
                      <td>
                        <strong>{{ u.fullName }}</strong>
                        <div class="small-text">{{ '@' + u.username }}</div>
                      </td>
                      <td><span [class.text-danger]="u.unpaidFines > 0">{{ u.unpaidFines | currency }}</span></td>
                      <td>{{ u.paidFines | currency }}</td>
                      <td>{{ u.unpaidIssuesCount }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }
      }
    </div>
  `,
  styles: [`
    .overdue-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
    .overdue-title-row { display: flex; align-items: center; gap: 0.75rem; }
    .overdue-icon { font-size: 1.2rem; }
    .overdue-title-row h2 { margin: 0; font-family: 'Fraunces', serif; font-size: 1.2rem; color: var(--text-dark); }
    .overdue-count { background: var(--danger); color: white; font-size: 0.75rem; font-weight: 700; padding: 0.1rem 0.55rem; border-radius: 999px; }
    .overdue-fines-total { font-size: 0.82rem; color: var(--text-muted); }
    .overdue-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .overdue-row {
      display: flex; align-items: center; gap: 1rem; padding: 0.85rem 1rem;
      border-radius: 10px; border: 1px solid #fca5a5; background: #fff5f5;
      position: relative; overflow: hidden;
    }
    .overdue-stripe { position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--danger); }
    .overdue-book-info, .overdue-user-info, .overdue-due-info { display: flex; flex-direction: column; flex: 1; }
    .overdue-book-info strong { font-size: 0.875rem; color: var(--text-dark); }
    .overdue-book-info span, .overdue-user-info span { font-size: 0.78rem; color: var(--text-muted); }
    .overdue-user-name { font-weight: 600; color: var(--text-dark); font-size: 0.875rem; }
    .overdue-due-date { font-size: 0.82rem; color: var(--text-muted); }
    .overdue-days-badge { font-size: 0.72rem; font-weight: 700; background: #fee2e2; color: var(--danger); padding: 0.1rem 0.5rem; border-radius: 999px; width: fit-content; margin-top: 0.1rem; }
    .overdue-fine { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; }
    .overdue-fine-amount { font-weight: 700; color: var(--danger); font-size: 0.95rem; }
    .overdue-fine-label { font-size: 0.72rem; color: var(--text-muted); }
    .fines-report-summary { display: flex; gap: 1.5rem; flex-wrap: wrap; margin-bottom: 1rem; background: #faf9ff; border: 1px solid var(--lavender-200); border-radius: 10px; padding: 1rem 1.25rem; }
    .fines-report-stat { display: flex; flex-direction: column; gap: 0.2rem; font-size: 0.85rem; color: var(--text-muted); }
    .fines-report-stat strong { font-size: 1rem; }
    .text-danger { color: var(--danger); font-weight: 600; }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  stats: DashboardStats | null = null;
  overdueIssues: OverdueIssue[] = [];
  overdueReport: { summary: { totalOverdue: number; totalFinesAccrued: string; unpaidFinesCount: number } } | null = null;
  finesReport: FinesReport | null = null;
  loading = true;
  private destroy$ = new Subject<void>();

  constructor(private fineService: FineService) {}

  ngOnInit(): void {
    // GET /api/stats/dashboard
    this.fineService.getDashboardStats().pipe(takeUntil(this.destroy$)).subscribe({
      next: s => { this.stats = s; this.loading = false; this.patchStats(); },
      error: () => this.loading = false
    });

    // GET /api/stats/reports/overdue
    this.fineService.getOverdueReport().pipe(takeUntil(this.destroy$)).subscribe({
      next: res => {
        this.overdueReport = res;
        this.overdueIssues = res.overdueIssues ?? [];
        this.patchStats();
        this.patchFinesReport();
      },
      error: () => {}
    });

    // GET /api/fines/report
    this.fineService.getFinesReport().pipe(takeUntil(this.destroy$)).subscribe({
      next: report => { this.finesReport = report; this.patchFinesReport(); },
      error: () => {}
    });
  }

  /**
   * The dashboard stats endpoint reads user.totalFines which is only updated on book return —
   * so active overdue fines are missing. Patch using the overdue report's currentFine values
   * which are calculated live by the server.
   */
  private patchStats(): void {
    if (!this.stats || !this.overdueIssues.length) return;

    const liveFinesTotal = this.overdueIssues
      .filter(i => !i.finePaid)
      .reduce((sum, i) => sum + (i.currentFine ?? 0), 0);

    // stats.fines.totalUnpaidFines comes as a string from the API
    const recorded = parseFloat(this.stats.fines.totalUnpaidFines as unknown as string) || 0;

    this.stats = {
      ...this.stats,
      fines: {
        ...this.stats.fines,
        totalUnpaidFines: (recorded + liveFinesTotal).toFixed(2) as unknown as string
      }
    };
  }

  /**
   * GET /api/fines/report also reads user.totalFines — same bug.
   * Patch each user row and the summary using overdue report data.
   */
  private patchFinesReport(): void {
    if (!this.finesReport || !this.overdueIssues.length) return;

    // Group live fines by userId from the overdue report
    const liveByUser = new Map<number, number>();
    for (const issue of this.overdueIssues) {
      if (!issue.finePaid && issue.currentFine > 0) {
        liveByUser.set(issue.user.id, (liveByUser.get(issue.user.id) ?? 0) + issue.currentFine);
      }
    }
    if (!liveByUser.size) return;

    let extraUnpaid = 0;
    const patchedUsers = this.finesReport.users.map(u => {
      const live = liveByUser.get(u.userId) ?? 0;
      extraUnpaid += live;
      return live > 0
        ? { ...u, unpaidFines: parseFloat((u.unpaidFines + live).toFixed(2)) }
        : u;
    });

    // Add users who have live fines but no recorded fines yet (unpaidFines was 0 → not in list)
    for (const [userId, live] of liveByUser) {
      if (!patchedUsers.find(u => u.userId === userId)) {
        const overdue = this.overdueIssues.find(i => i.user.id === userId);
        if (overdue) {
          patchedUsers.push({
            userId,
            username: overdue.user.username,
            fullName: overdue.user.fullName,
            unpaidFines: parseFloat(live.toFixed(2)),
            paidFines: 0,
            unpaidIssuesCount: 1
          });
          extraUnpaid += live;
        }
      }
    }

    this.finesReport = {
      ...this.finesReport,
      summary: {
        ...this.finesReport.summary,
        totalUnpaidFines: parseFloat((this.finesReport.summary.totalUnpaidFines + extraUnpaid).toFixed(2)),
        usersWithUnpaidFines: patchedUsers.filter(u => u.unpaidFines > 0).length
      },
      users: patchedUsers
    };
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}