import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, takeUntil, switchMap } from 'rxjs';
import { Book } from '../../models/book.model';
import { BookService } from '../book.service';
import { IssueService } from '../../my-books/issue.service';
import { AuthService } from '../../auth/auth.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent, ConfirmDialogComponent, DatePipe],
  templateUrl: './book-detail.component.html'
})
export class BookDetailComponent implements OnInit, OnDestroy {
  book: Book | null = null;
  loading = true;
  error = '';
  showBorrow = false;
  successMsg = '';
  isLoggedIn = false;

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private bookService: BookService,
    private issueService: IssueService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(u => this.isLoggedIn = !!u);

    this.route.paramMap.pipe(
      switchMap(params => {
        const id = Number(params.get('id'));
        return this.bookService.getById(id);
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: book => { this.book = book; this.loading = false; },
      error: () => { this.error = 'Failed to load book'; this.loading = false; }
    });
  }

  confirmBorrow(): void {
    if (!this.book) return;
    this.issueService.borrowBook(this.book.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.successMsg = 'Book borrowed successfully!';
        this.showBorrow = false;
        if (this.book) this.book = { ...this.book, availableCopies: this.book.availableCopies - 1 };
      },
      error: (err) => { this.error = err?.error?.error || 'Borrow failed'; this.showBorrow = false; }
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
