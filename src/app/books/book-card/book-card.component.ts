import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Book } from '../../models/book.model';
import { HighlightDirective } from '../../shared/highlight.directive';
import { TruncatePipe } from '../../shared/truncate.pipe';

@Component({
  selector: 'app-book-card',
  standalone: true,
  imports: [CommonModule, RouterLink, HighlightDirective, TruncatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './book-card.component.html'
})
export class BookCardComponent {
  @Input({ required: true }) book!: Book;
  @Input() canBorrow = false;
  @Output() borrowClicked = new EventEmitter<Book>();

  get isUnavailable(): boolean {
    return this.book.availableCopies === 0;
  }

  onBorrow(): void {
    this.borrowClicked.emit(this.book);
  }

  getCoverColor(): string {
    const colors = ['#c4b5fd','#a78bfa','#8b5cf6','#7c3aed','#ddd6fe','#ede9fe'];
    return colors[this.book.id % colors.length];
  }
}
