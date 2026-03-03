import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Book } from '../../models/book.model';
import { BookService } from '../../books/book.service';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-overlay" (click)="cancelled.emit()">
      <div class="form-modal" (click)="$event.stopPropagation()">
        <h2>{{ editBook ? 'Edit Book' : 'Add New Book' }}</h2>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Title *</label>
            <input formControlName="title" class="form-input" placeholder="Book title" [class.error]="isInvalid('title')" />
            @if (isInvalid('title')) { <span class="field-error">Title is required</span> }
          </div>

          <div class="form-group">
            <label>Description *</label>
            <textarea formControlName="body" class="form-input" rows="3" placeholder="Book description" [class.error]="isInvalid('body')"></textarea>
            @if (isInvalid('body')) { <span class="field-error">Description is required</span> }
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>ISBN</label>
              <input formControlName="isbn" class="form-input" placeholder="ISBN" />
            </div>
            <div class="form-group">
              <label>Category</label>
              <input formControlName="category" class="form-input" placeholder="Category" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Published Year</label>
              <input formControlName="publishedYear" type="number" class="form-input" placeholder="2024" />
            </div>
            <div class="form-group">
              <label>Total Copies *</label>
              <input formControlName="totalCopies" type="number" class="form-input" [class.error]="isInvalid('totalCopies')" />
              @if (isInvalid('totalCopies')) { <span class="field-error">At least 1 copy required</span> }
            </div>
          </div>

          <div class="form-group">
            <label>Cover Image URL <span class="optional-label">(optional)</span></label>
            <input formControlName="coverImage" class="form-input" placeholder="https://example.com/cover.jpg" />
            @if (coverImagePreview) {
              <div class="cover-preview">
                <img [src]="coverImagePreview" alt="Cover preview" class="cover-preview-img" (error)="onImageError()" />
              </div>
            }
          </div>

          @if (errorMsg) { <div class="alert-error">{{ errorMsg }}</div> }

          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="cancelled.emit()">Cancel</button>
            <button type="submit" class="btn-primary" [disabled]="form.invalid || loading">
              {{ loading ? 'Saving…' : (editBook ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-overlay { position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:1000; }
    .form-modal { background:white;border-radius:16px;padding:2rem;width:90%;max-width:560px;max-height:90vh;overflow-y:auto; }
    h2 { margin:0 0 1.5rem;color:var(--text-dark); }
    .form-row { display:grid;grid-template-columns:1fr 1fr;gap:1rem; }
    .form-actions { display:flex;gap:0.75rem;justify-content:flex-end;margin-top:1.5rem; }
    textarea.form-input { resize:vertical; }
    .cover-preview { margin-top:0.5rem; }
    .cover-preview-img { width:100%;max-height:200px;object-fit:cover;border-radius:8px;border:1px solid var(--lavender-200); }
  `]
})
export class BookFormComponent implements OnInit, OnChanges, OnDestroy {
  @Input() editBook: Book | null = null;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  form!: FormGroup;
  loading = false;
  errorMsg = '';
  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder, private bookService: BookService) {}

  ngOnInit(): void {
    this.buildForm();
    if (this.editBook) this.form.patchValue(this.editBook);
  }

  ngOnChanges(): void {
    if (this.form && this.editBook) this.form.patchValue(this.editBook);
  }

  buildForm(): void {
    this.form = this.fb.group({
      title: ['', Validators.required],
      body: ['', Validators.required],
      isbn: [''],
      category: [''],
      publishedYear: [null],
      totalCopies: [1, [Validators.required, Validators.min(1)]],
      coverImage: ['']
    });
  }

  get coverImagePreview(): string {
    return this.form.get('coverImage')?.value || '';
  }

  onImageError(): void {
    this.form.get('coverImage')?.setValue('');
  }

  isInvalid(ctrl: string): boolean {
    const c = this.form.get(ctrl);
    return !!(c?.invalid && c?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const val = this.form.value;
    const obs$ = this.editBook
      ? this.bookService.update(this.editBook.id, val)
      : this.bookService.create(val);
    obs$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.loading = false; this.saved.emit(); },
      error: (err) => { this.errorMsg = err?.error?.error || 'Save failed'; this.loading = false; }
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
