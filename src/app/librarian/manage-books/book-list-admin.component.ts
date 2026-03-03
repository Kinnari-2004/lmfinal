import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { Book } from '../../models/book.model';
import { BookService } from '../../books/book.service';
import { BookFormComponent } from './book-form.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { TruncatePipe } from '../../shared/truncate.pipe';

@Component({
  selector: 'app-book-list-admin',
  standalone: true,
  imports: [CommonModule, BookFormComponent, ConfirmDialogComponent, LoadingSpinnerComponent, TruncatePipe],
  template: `
    <div class="page-container">
      <div class="page-header-row">
        <div>
          <h1>Manage Books</h1>
          <p>{{ books.length }} books in catalogue</p>
        </div>
        <button class="btn-primary" (click)="openForm(null)">+ Add Book</button>
      </div>

      @if (successMsg) { <div class="alert-success">{{ successMsg }}</div> }
      @if (error) { <div class="alert-error">{{ error }}</div> }

      @if (loading) {
        <app-loading-spinner />
      } @else {
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>ISBN</th>
                <th>Copies</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (book of books; track book.id) {
                <tr>
                  <td>
                    <strong>{{ book.title }}</strong>
                    <div class="small-text">{{ book.body | truncate:60 }}</div>
                  </td>
                  <td>{{ book.category | titlecase }}</td>
                  <td>{{ book.isbn || '—' }}</td>
                  <td>
                    <span [ngClass]="{ 'copies-low': book.availableCopies === 0 }">
                      {{ book.availableCopies }}/{{ book.totalCopies }}
                    </span>
                  </td>
                  <td>
                    <div class="table-actions">
                      <button class="btn-sm btn-outline" (click)="openForm(book)">Edit</button>
                      <button class="btn-sm btn-danger-sm" (click)="deleteTarget = book">Delete</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (showForm) {
      <app-book-form
        [editBook]="editTarget"
        (saved)="onSaved()"
        (cancelled)="showForm = false"
      />
    }

    @if (deleteTarget) {
      <app-confirm-dialog
        [message]="'Delete: ' + deleteTarget.title"
        (confirmed)="confirmDelete()"
        (cancelled)="deleteTarget = null"
      >
        <p>This action cannot be undone. Books with active loans cannot be deleted.</p>
      </app-confirm-dialog>
    }
  `
})
export class BookListAdminComponent implements OnInit, OnDestroy {
  books: Book[] = [];
  loading = false;
  error = '';
  successMsg = '';
  showForm = false;
  editTarget: Book | null = null;
  deleteTarget: Book | null = null;

  private destroy$ = new Subject<void>();

  constructor(private bookService: BookService) {}

  ngOnInit(): void { this.loadBooks(); }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: books => { this.books = books; this.loading = false; },
      error: () => { this.error = 'Failed to load books'; this.loading = false; }
    });
  }

  openForm(book: Book | null): void {
    this.editTarget = book;
    this.showForm = true;
  }

  onSaved(): void {
    this.showForm = false;
    this.successMsg = `Book ${this.editTarget ? 'updated' : 'created'} successfully!`;
    this.loadBooks();
    setTimeout(() => this.successMsg = '', 3000);
  }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    this.bookService.delete(this.deleteTarget.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.successMsg = 'Book deleted.';
        this.deleteTarget = null;
        this.loadBooks();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => { this.error = err?.error?.error || 'Delete failed'; this.deleteTarget = null; }
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
