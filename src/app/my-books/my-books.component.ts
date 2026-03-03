import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Issue } from '../models/issue.model';
import { FinesResponse, FineItem } from '../models/fine.model';
import { IssueService } from './issue.service';
import { FineService } from './fine.service';
import { AuthService } from '../auth/auth.service';
import { User } from '../models/user.model';
import { LoadingSpinnerComponent } from '../shared/loading-spinner.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { DaysUntilPipe } from '../shared/days-until.pipe';
import { OverdueStatusPipe } from '../shared/overdue-status.pipe';

@Component({
  selector: 'app-my-books',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, RouterLink, LoadingSpinnerComponent, ConfirmDialogComponent, DaysUntilPipe, OverdueStatusPipe],
  templateUrl: './my-books.component.html',
  providers: [CurrencyPipe]
})
export class MyBooksComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  allIssues: Issue[] = [];   // full history from GET /api/issues
  issues: Issue[] = [];      // active only from GET /api/issues/user/:id
  fines: FinesResponse | null = null;
  loading = false;
  error = ''
  successMsg = '';
  returnTarget: Issue | null = null;
  renewTarget: Issue | null = null;
  /** Issue whose fine we want to pay individually */
  payFineTarget: FineItem | null = null;
  payingAllFines = false;

  private destroy$ = new Subject<void>();

  constructor(
    private issueService: IssueService,
    private fineService: FineService,
    private auth: AuthService,
    private currencyPipe: CurrencyPipe
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadIssues(user.id);
        this.loadFines(user.id);
      }
    });
  }

  // Fine config — mirrors server/data/config.json fines block
  private readonly FINE_PER_DAY = 0.50;
  private readonly FINE_MAX     = 20.00;
  private readonly GRACE_DAYS   = 1;

  /** Calculate the live accruing fine for an active (not yet returned) issue.
   *  Mirrors server database.js calculateFine: uses date-fns differenceInDays
   *  semantics (whole elapsed days, floor) so amounts stay in sync. */
  private calcLiveFine(issue: Issue): number {
    const now       = new Date();
    const due       = new Date(issue.dueDate);
    const effective = new Date(due);
    effective.setDate(effective.getDate() + this.GRACE_DAYS);
    if (now <= effective) return 0;
    const days = Math.floor((now.getTime() - effective.getTime()) / (1000 * 60 * 60 * 24));
    return parseFloat(Math.min(days * this.FINE_PER_DAY, this.FINE_MAX).toFixed(2));
  }

  /** Patch a FinesResponse to include live fines from currently active overdue issues. */
  private patchFinesWithLive(fines: FinesResponse, activeIssues: Issue[]): FinesResponse {
    const liveItems: FineItem[] = activeIssues
      .map(issue => ({ issue, amount: this.calcLiveFine(issue) }))
      .filter(x => x.amount > 0)
      .map(x => ({
        issueId:   x.issue.id,
        bookTitle: x.issue.book?.title ?? `Book #${x.issue.bookId}`,
        fineAmount: x.amount,
        finePaid:  false,
        isLive:    true
      }));

    const liveTotal = liveItems.reduce((s, i) => s + i.fineAmount, 0);

    return {
      ...fines,
      unpaidFines:       parseFloat((fines.unpaidFines + liveTotal).toFixed(2)),
      totalFines:        parseFloat((fines.totalFines  + liveTotal).toFixed(2)),
      unpaidIssuesCount: fines.unpaidIssuesCount + liveItems.length,
      issuesWithFines:   [...(fines.issuesWithFines ?? []), ...liveItems]
    };
  }

  loadIssues(userId: number): void {
    this.loading = true;
    // Active loans: GET /api/issues/user/:id (returns active/non-returned only)
    this.issueService.getUserIssues(userId).pipe(takeUntil(this.destroy$)).subscribe({
      next: issues => {
        this.issues = issues;
        this.loading = false;
        // Re-patch fines now that we have active issues
        if (this.fines) {
          this.fines = this.patchFinesWithLive(this.fines, issues);
        }
      },
      error: () => { this.error = 'Failed to load books'; this.loading = false; }
    });
    // Full history: GET /api/issues (returns all issues for the current logged-in user)
    this.issueService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: all => { this.allIssues = all; },
      error: () => {}
    });
  }

  loadFines(userId: number): void {
    this.fineService.getUserFines(userId).pipe(takeUntil(this.destroy$)).subscribe({
      next: fines => {
        // Merge in any live fines from already-loaded active issues
        this.fines = this.patchFinesWithLive(fines, this.issues);
      },
      error: () => {}
    });
  }

  confirmReturn(): void {
    if (!this.returnTarget || !this.currentUser) return;
    this.issueService.returnBook(this.returnTarget.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.successMsg = res.hasFine
          ? `Book returned. Fine accrued: ${this.currencyPipe.transform(res.fine)} — see Fines section below.`
          : 'Book returned successfully!';
        this.returnTarget = null;
        this.loadIssues(this.currentUser!.id);
        this.loadFines(this.currentUser!.id);
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: (err) => { this.error = err?.error?.error || 'Return failed'; this.returnTarget = null; }
    });
  }

  confirmRenew(): void {
    if (!this.renewTarget || !this.currentUser) return;
    this.issueService.renewBook(this.renewTarget.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.successMsg = 'Book renewed for 7 more days!';
        this.renewTarget = null;
        this.loadIssues(this.currentUser!.id);
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => { this.error = err?.error?.error || 'Renewal failed'; this.renewTarget = null; }
    });
  }

  /** Pay a single fine — POST /api/fines/:issueId/pay */
  confirmPayFine(): void {
    if (!this.payFineTarget || !this.currentUser) return;
    this.fineService.payFine(this.payFineTarget.issueId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.successMsg = `Fine of ${this.currencyPipe.transform(res.amountPaid)} paid. Remaining: ${this.currencyPipe.transform(res.remainingFines)}`;
        this.payFineTarget = null;
        this.loadFines(this.currentUser!.id);
        this.loadIssues(this.currentUser!.id);
        setTimeout(() => this.successMsg = '', 4000);
      },
      error: (err) => { this.error = err?.error?.error || 'Payment failed'; this.payFineTarget = null; }
    });
  }

  /** True only when there are recorded (post-return) fines the server can actually process. */
  get hasPayableFines(): boolean {
    return (this.fines?.issuesWithFines ?? []).some(f => !f.finePaid && !f.isLive);
  }

  /** Pay all fines at once — POST /api/fines/user/:userId/pay-all */
  payAllFines(): void {
    if (!this.currentUser) return;
    this.payingAllFines = true;
    this.fineService.payAllFines(this.currentUser.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.successMsg = `All fines cleared! Total paid: ${this.currencyPipe.transform(res.amountPaid)}`;
        this.payingAllFines = false;
        this.loadFines(this.currentUser!.id);
        this.loadIssues(this.currentUser!.id);
        setTimeout(() => this.successMsg = '', 4000);
      },
      error: (err) => { this.error = err?.error?.error || 'Payment failed'; this.payingAllFines = false; }
    });
  }

  getStatusClass(issue: Issue): string {
    return `status-${issue.status}`;
  }

  trackById(_i: number, issue: Issue): number { return issue.id; }
  trackByIssueId(_i: number, item: FineItem): number { return item.issueId; }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}