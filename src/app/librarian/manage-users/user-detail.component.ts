import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { User } from '../../models/user.model';
import { Issue } from '../../models/issue.model';
import { AuthService, UserStats } from '../../auth/auth.service';
import { FinesResponse, FinePreview, FineItem } from '../../models/fine.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { FineService } from '../../my-books/fine.service';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, LoadingSpinnerComponent],
  styles: [`
    .overlay {
      position: fixed; inset: 0; background: rgba(30,27,75,0.45);
      display: flex; align-items: flex-start; justify-content: flex-end;
      z-index: 1000; padding: 0;
    }
    .panel {
      width: 100%; max-width: 620px; height: 100vh;
      background: white; overflow-y: auto;
      box-shadow: -8px 0 40px rgba(124,58,237,0.18);
      display: flex; flex-direction: column;
      animation: slideIn 0.2s ease;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to   { transform: translateX(0);    opacity: 1; }
    }
    .panel-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1.5rem 1.75rem 1rem;
      border-bottom: 1px solid #ede9fe;
      position: sticky; top: 0; background: white; z-index: 2;
    }
    .panel-header h2 {
      font-family: 'Fraunces', serif; font-size: 1.25rem;
      color: #1e1b4b; margin: 0;
    }
    .close-btn {
      width: 36px; height: 36px; border-radius: 8px;
      border: 1px solid #e5e7eb; background: white; cursor: pointer;
      font-size: 1.1rem; display: flex; align-items: center; justify-content: center;
      color: #6b7280; transition: all 0.15s;
    }
    .close-btn:hover { border-color: #ef4444; color: #ef4444; background: #fff5f5; }
    .panel-body { padding: 1.5rem 1.75rem; flex: 1; }

    .profile-card {
      display: flex; align-items: center; gap: 1.25rem;
      background: #f5f3ff; border: 1px solid #ddd6fe;
      border-radius: 14px; padding: 1.25rem; margin-bottom: 1.5rem;
    }
    .profile-avatar {
      width: 60px; height: 60px; border-radius: 50%;
      background: #8b5cf6; color: white;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.5rem; font-weight: 700; flex-shrink: 0;
    }
    .profile-info h3 { font-family: 'Fraunces', serif; font-size: 1.15rem; color: #1e1b4b; margin: 0 0 0.25rem; }
    .profile-meta { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.4rem; }
    .meta-pill {
      font-size: 0.75rem; padding: 0.15rem 0.6rem; border-radius: 999px;
      background: white; border: 1px solid #ddd6fe; color: #4c1d95; font-weight: 500;
    }
    .meta-pill.danger { background: #fee2e2; border-color: #fca5a5; color: #991b1b; }
    .meta-pill.success { background: #d1fae5; border-color: #6ee7b7; color: #065f46; }
    .meta-pill.warning { background: #fef3c7; border-color: #fcd34d; color: #92400e; }

    .info-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .info-item {
      background: #faf9ff; border: 1px solid #ede9fe;
      border-radius: 10px; padding: 0.85rem 1rem;
    }
    .info-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em; color: #8b5cf6; font-weight: 700; margin-bottom: 0.2rem; }
    .info-value { font-size: 0.9rem; color: #1e1b4b; font-weight: 600; }
    .info-value.muted { color: #6b7280; font-weight: 400; }

    .stats-row {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .stat-mini {
      background: white; border: 1px solid #ede9fe; border-radius: 10px;
      padding: 0.75rem 0.5rem; text-align: center;
    }
    .stat-mini .num { font-family: 'Fraunces', serif; font-size: 1.4rem; font-weight: 700; color: #1e1b4b; }
    .stat-mini .lbl { font-size: 0.7rem; color: #6b7280; font-weight: 500; }
    .stat-mini.overdue { border-color: #fca5a5; background: #fff5f5; }
    .stat-mini.overdue .num { color: #ef4444; }

    .fines-card {
      background: #fffbeb; border: 1px solid #fcd34d;
      border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1.5rem;
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;
    }
    .fines-card.no-fines { background: #f0fdf4; border-color: #86efac; }
    .fines-label { font-size: 0.8rem; color: #92400e; font-weight: 600; }
    .fines-label.no-fines { color: #065f46; }
    .fines-amounts { display: flex; gap: 1rem; font-size: 0.85rem; }
    .fines-amounts span { color: #6b7280; }
    .fines-amounts strong { color: #1e1b4b; }

    .section-title {
      font-family: 'Fraunces', serif; font-size: 1rem;
      color: #1e1b4b; margin: 0 0 0.75rem; display: flex; align-items: center; gap: 0.5rem;
    }
    .section-title .count {
      font-family: 'DM Sans', sans-serif; font-size: 0.75rem;
      background: #ede9fe; color: #7c3aed; padding: 0.1rem 0.5rem;
      border-radius: 999px; font-weight: 600;
    }

    .issues-section { margin-bottom: 1.5rem; }
    .issue-item {
      display: flex; align-items: flex-start; gap: 0.75rem;
      padding: 0.85rem; border-radius: 10px; margin-bottom: 0.5rem;
      border: 1px solid #ede9fe; background: #faf9ff;
    }
    .issue-item.overdue { border-color: #fca5a5; background: #fff5f5; }
    .issue-item.returned { border-color: #86efac; background: #f0fdf4; }
    .issue-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; margin-top: 5px; }
    .dot-issued { background: #8b5cf6; }
    .dot-overdue { background: #ef4444; }
    .dot-returned { background: #10b981; }
    .issue-book { flex: 1; }
    .issue-book strong { font-size: 0.875rem; color: #1e1b4b; display: block; }
    .issue-book span { font-size: 0.78rem; color: #6b7280; }
    .issue-right { text-align: right; flex-shrink: 0; }
    .issue-status-badge {
      font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
      padding: 0.15rem 0.55rem; border-radius: 999px;
    }
    .badge-issued { background: #ede9fe; color: #7c3aed; }
    .badge-overdue { background: #fee2e2; color: #ef4444; }
    .badge-returned { background: #d1fae5; color: #065f46; }
    .fine-line { font-size: 0.75rem; color: #92400e; margin-top: 0.2rem; }

    .empty-msg { color: #6b7280; font-style: italic; font-size: 0.875rem; padding: 0.5rem 0; }

    .fine-items-section { margin-bottom: 1.5rem; }
    .fine-item-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0.65rem 0.85rem; border-radius: 8px; margin-bottom: 0.4rem;
      border: 1px solid #fcd34d; background: #fffbeb;
    }
    .fine-item-row.fine-paid-row { border-color: #86efac; background: #f0fdf4; }
    .fine-item-info { display: flex; align-items: center; gap: 0.75rem; flex: 1; }
    .fine-item-book { font-size: 0.875rem; font-weight: 600; color: #1e1b4b; }
    .fine-item-amount { font-size: 0.875rem; font-weight: 700; color: #92400e; }
    .fine-paid-badge { font-size: 0.72rem; padding: 0.1rem 0.5rem; border-radius: 999px; background: #d1fae5; color: #065f46; font-weight: 600; }
    .fine-unpaid-badge { font-size: 0.72rem; padding: 0.1rem 0.5rem; border-radius: 999px; background: #fee2e2; color: #991b1b; font-weight: 600; }

    .actions-row {
      display: flex; gap: 0.75rem; padding-top: 1rem;
      border-top: 1px solid #ede9fe; margin-top: 1rem;
    }
  `],
  template: `
    <div class="overlay" (click)="closed.emit()">
      <div class="panel" (click)="$event.stopPropagation()">
        <div class="panel-header">
          <h2>Member Details</h2>
          <button class="close-btn" (click)="closed.emit()">✕</button>
        </div>

        <div class="panel-body">
          @if (loading) {
            <app-loading-spinner />
          } @else {

            <!-- Profile Card -->
            <div class="profile-card">
              <div class="profile-avatar">{{ user.fullName.charAt(0).toUpperCase() }}</div>
              <div class="profile-info">
                <h3>{{ user.fullName }}</h3>
                <div style="font-size:0.83rem;color:#6b7280;">{{ user.email }}</div>
                <div class="profile-meta">
                  <span class="meta-pill">{{ '@' + user.username }}</span>
                  <span class="meta-pill" [class.danger]="user.role === 'librarian'">{{ user.role | titlecase }}</span>
                  <span class="meta-pill" [class.success]="user.isActive" [class.danger]="!user.isActive">
                    {{ user.isActive ? 'Active' : 'Inactive' }}
                  </span>
                  @if ((finesData?.unpaidFines ?? 0) > 0) {
                    <span class="meta-pill warning">{{ finesData!.unpaidFines | currency }} unpaid</span>
                  }
                </div>
              </div>
            </div>

            <!-- Info Grid -->
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Books Limit</div>
                <div class="info-value">{{ user.currentBooksCount }} / {{ user.maxBooksAllowed }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Member Since</div>
                <div class="info-value">{{ user.joinDate | date:'MMM d, y' }}</div>
              </div>
              @if (user.phone) {
                <div class="info-item">
                  <div class="info-label">Phone</div>
                  <div class="info-value">{{ user.phone }}</div>
                </div>
              }
              @if (user.address) {
                <div class="info-item" style="grid-column: span 2;">
                  <div class="info-label">Address</div>
                  <div class="info-value">{{ user.address }}</div>
                </div>
              }
              @if (!user.phone && !user.address) {
                <div class="info-item">
                  <div class="info-label">Phone</div>
                  <div class="info-value muted">Not provided</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Address</div>
                  <div class="info-value muted">Not provided</div>
                </div>
              }
            </div>

            <!-- Borrow Stats -->
            @if (stats) {
              <div class="stats-row">
                <div class="stat-mini">
                  <div class="num">{{ stats.totalBorrowed }}</div>
                  <div class="lbl">Total</div>
                </div>
                <div class="stat-mini">
                  <div class="num">{{ stats.currentlyBorrowed }}</div>
                  <div class="lbl">Active</div>
                </div>
                <div class="stat-mini">
                  <div class="num">{{ stats.returned }}</div>
                  <div class="lbl">Returned</div>
                </div>
                <div class="stat-mini" [class.overdue]="stats.overdue > 0">
                  <div class="num">{{ stats.overdue }}</div>
                  <div class="lbl">Overdue</div>
                </div>
              </div>
            }

            <!-- Per-Issue Fine Breakdown from GET /api/fines/user/:userId -->
            @if (finesData && finesData.issuesWithFines.length > 0) {
              <div class="fine-items-section">
                @for (fineItem of finesData.issuesWithFines; track fineItem.issueId) {
                  <div class="fine-item-row" [class.fine-paid-row]="fineItem.finePaid">
                    <div class="fine-item-info">
                      <span class="fine-item-book">{{ fineItem.bookTitle }}</span>
                      <span class="fine-item-amount">{{ fineItem.fineAmount | currency }}</span>
                      @if (fineItem.finePaid) {
                        <span class="fine-paid-badge">✓ Paid</span>
                      } @else {
                        <span class="fine-unpaid-badge">Unpaid</span>
                      }
                    </div>
                    @if (!fineItem.finePaid) {
                      <button class="btn-sm btn-primary" [disabled]="actionLoading" (click)="payFineForIssue(fineItem.issueId)">
                        Pay {{ fineItem.fineAmount | currency }}
                      </button>
                    }
                  </div>
                }
              </div>
            }

            <!-- Active Loans -->
            <div class="issues-section">
              <h3 class="section-title">
                Current Loans
                <span class="count">{{ activeIssues.length }}</span>
              </h3>
              @if (activeIssues.length === 0) {
                <div class="empty-msg">No active loans</div>
              }
              @for (issue of activeIssues; track issue.id) {
                <div class="issue-item" [class.overdue]="issue.status === 'overdue'">
                  <div class="issue-dot"
                    [class.dot-issued]="issue.status === 'issued'"
                    [class.dot-overdue]="issue.status === 'overdue'">
                  </div>
                  <div class="issue-book">
                    <strong>{{ issue.book?.title || 'Book #' + issue.bookId }}</strong>
                    <span>ISBN: {{ issue.book?.isbn || '—' }} · Due {{ issue.dueDate | date:'MMM d, y' }}</span>
                  </div>
                  <div class="issue-right">
                    <span class="issue-status-badge"
                      [class.badge-issued]="issue.status === 'issued'"
                      [class.badge-overdue]="issue.status === 'overdue'">
                      {{ issue.status }}
                    </span>
                    @if (issue.status === 'overdue' && calculatedFines.get(issue.id); as fine) {
                      <div class="fine-line">Fine: {{ fine.calculatedFine | currency }}</div>
                    } @else if (issue.fineAmount > 0) {
                      <div class="fine-line">Fine: {{ issue.fineAmount | currency }}</div>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Borrow History -->
            <div class="issues-section">
              <h3 class="section-title">
                Borrow History
                <span class="count">{{ returnedIssues.length }}</span>
              </h3>
              @if (returnedIssues.length === 0) {
                <div class="empty-msg">No borrow history</div>
              }
              @for (issue of returnedIssues.slice(0, showAllHistory ? 9999 : 5); track issue.id) {
                <div class="issue-item returned">
                  <div class="issue-dot dot-returned"></div>
                  <div class="issue-book">
                    <strong>{{ issue.book?.title || 'Book #' + issue.bookId }}</strong>
                    <span>Returned {{ issue.returnDate | date:'MMM d, y' }}</span>
                  </div>
                  <div class="issue-right">
                    <span class="issue-status-badge badge-returned">returned</span>
                    @if (issue.fineAmount > 0) {
                      <div class="fine-line" [style.color]="issue.finePaid ? '#065f46' : '#92400e'">
                        {{ issue.fineAmount | currency }} {{ issue.finePaid ? '(paid)' : '(unpaid)' }}
                      </div>
                    }
                  </div>
                </div>
              }
              @if (returnedIssues.length > 5 && !showAllHistory) {
                <button class="btn-outline btn-sm" style="margin-top:0.5rem;" (click)="showAllHistory = true">
                  Show all {{ returnedIssues.length }} records
                </button>
              }
            </div>

            <!-- Actions -->
            <div class="actions-row">
              <button class="btn-sm"
                [class.btn-danger-sm]="user.isActive"
                [class.btn-outline]="!user.isActive"
                [disabled]="actionLoading"
                (click)="toggleStatus()">
                {{ actionLoading ? 'Saving…' : (user.isActive ? 'Deactivate Account' : 'Activate Account') }}
              </button>
            </div>

            @if (successMsg) { <div class="alert-success" style="margin-top:1rem;">{{ successMsg }}</div> }
            @if (error) { <div class="alert-error" style="margin-top:1rem;">{{ error }}</div> }
          }
        </div>
      </div>
    </div>
  `
})
export class UserDetailComponent implements OnInit, OnDestroy {
  @Input({ required: true }) user!: User;
  @Output() closed = new EventEmitter<void>();
  @Output() userUpdated = new EventEmitter<void>();

  issues: Issue[] = [];
  stats: UserStats | null = null;
  finesData: FinesResponse | null = null;
  calculatedFines = new Map<number, FinePreview>();
  loading = true;
  actionLoading = false;
  successMsg = '';
  error = '';
  showAllHistory = false;

  private destroy$ = new Subject<void>();

  constructor(private auth: AuthService, private fineService: FineService) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;

    // GET /api/users/:id/issues — full borrowing history (librarian only)
    this.auth.getUserIssueHistory(this.user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: issues => {
          this.issues = issues;
          this.loading = false;
          // For each overdue issue, fetch live fine preview
          this.issues
            .filter(i => i.status === 'overdue')
            .forEach(issue => {
              this.fineService.calculateFine(issue.id)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: preview => this.calculatedFines.set(issue.id, preview),
                  error: () => {}
                });
            });
        },
        error: () => { this.loading = false; }
      });

    // GET /api/users/:id/stats — borrowing statistics (librarian only)
    this.auth.getUserStats(this.user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: stats => this.stats = stats,
        error: () => {}
      });

    // GET /api/fines/user/:userId — fine summary
    this.fineService.getUserFines(this.user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: fines => this.finesData = fines,
        error: () => {}
      });
  }

  get activeIssues(): Issue[] {
    return this.issues.filter(i => i.status !== 'returned');
  }

  get returnedIssues(): Issue[] {
    return this.issues.filter(i => i.status === 'returned');
  }

  get overdueCount(): number {
    return this.issues.filter(i => i.status === 'overdue').length;
  }

  payFineForIssue(issueId: number): void {
    this.actionLoading = true;
    this.fineService.payFine(issueId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.successMsg = `Fine paid successfully. Remaining: \$${res.remainingFines}`;
          this.actionLoading = false;
          this.fineService.getUserFines(this.user.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({ next: f => this.finesData = f, error: () => {} });
          setTimeout(() => this.successMsg = '', 3000);
        },
        error: () => { this.error = 'Fine payment failed'; this.actionLoading = false; }
      });
  }

  toggleStatus(): void {
    this.actionLoading = true;
    this.auth.updateUser(this.user.id, { isActive: !this.user.isActive })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.successMsg = `Account ${this.user.isActive ? 'deactivated' : 'activated'} successfully.`;
          this.actionLoading = false;
          this.userUpdated.emit();
          setTimeout(() => this.successMsg = '', 3000);
        },
        error: () => { this.error = 'Update failed'; this.actionLoading = false; }
      });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}