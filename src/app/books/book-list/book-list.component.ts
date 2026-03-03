import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { Subject, takeUntil, fromEvent, debounceTime, distinctUntilChanged, switchMap, map, BehaviorSubject, Observable } from 'rxjs';
import { Book } from '../../models/book.model';
import { BookService } from '../book.service';
import { IssueService } from '../../my-books/issue.service';
import { AuthService } from '../../auth/auth.service';
import { BookCardComponent } from '../book-card/book-card.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, AsyncPipe, BookCardComponent, LoadingSpinnerComponent, ConfirmDialogComponent],
  templateUrl: './book-list.component.html'
})
export class BookListComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('searchInput') searchInputRef!: ElementRef<HTMLInputElement>;

  books$!: Observable<Book[]>;
  private booksSubject = new BehaviorSubject<Book[]>([]);

  categories: string[] = [];
  selectedCategory = '';
  loading = false;
  error = '';
  borrowTarget: Book | null = null;
  successMsg = '';
  isLoggedIn = false;

  private destroy$ = new Subject<void>();

  constructor(
    private bookService: BookService,
    private issueService: IssueService,
    private auth: AuthService
  ) {
    this.books$ = this.booksSubject.asObservable();
  }

  ngOnInit(): void {
    this.auth.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(u => {
      this.isLoggedIn = !!u;
    });
    this.loadBooks();
    this.loadCategories();
  }

  ngAfterViewInit(): void {
    fromEvent<Event>(this.searchInputRef.nativeElement, 'input').pipe(
      debounceTime(300),
      map(e => (e.target as HTMLInputElement).value.trim()),
      distinctUntilChanged(),
      switchMap(q => {
        if (!q) {
          return this.selectedCategory
            ? this.bookService.getByCategory(this.selectedCategory)
            : this.bookService.getAll();
        }
        return this.bookService.search(q);
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: books => this.booksSubject.next(books),
      error: () => this.error = 'Search failed'
    });
  }

  loadBooks(): void {
    this.loading = true;
    const obs$ = this.selectedCategory
      ? this.bookService.getByCategory(this.selectedCategory)
      : this.bookService.getAll();

    obs$.pipe(takeUntil(this.destroy$)).subscribe({
      next: books => { this.booksSubject.next(books); this.loading = false; },
      error: () => { this.error = 'Failed to load books'; this.loading = false; }
    });
  }

  loadCategories(): void {
    this.bookService.getCategories().pipe(takeUntil(this.destroy$)).subscribe({
      next: cats => this.categories = cats,
      error: () => {}
    });
  }

  onCategoryChange(cat: string): void {
    this.selectedCategory = cat;
    if (this.searchInputRef) this.searchInputRef.nativeElement.value = '';
    this.loadBooks();
  }

  onBorrow(book: Book): void {
    this.borrowTarget = book;
  }

  confirmBorrow(): void {
    if (!this.borrowTarget) return;
    this.issueService.borrowBook(this.borrowTarget.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.successMsg = `"${this.borrowTarget?.title}" borrowed successfully!`;
        this.borrowTarget = null;
        this.loadBooks();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.error = err?.error?.error || 'Borrow failed';
        this.borrowTarget = null;
      }
    });
  }

  trackById(_i: number, item: Book): number { return item.id; }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}