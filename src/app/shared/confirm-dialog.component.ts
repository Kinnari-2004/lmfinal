import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-backdrop" (click)="onCancel()">
      <div class="dialog-box" (click)="$event.stopPropagation()">
        <div class="dialog-header">
          <span class="dialog-icon">⚠️</span>
          <h3>{{ message }}</h3>
        </div>
        <div class="dialog-body">
          <ng-content></ng-content>
        </div>
        <div class="dialog-actions">
          <button class="btn-secondary" (click)="onCancel()">Cancel</button>
          <button class="btn-danger" (click)="onConfirm()">Confirm</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dialog-backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.4);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.15s ease;
    }
    .dialog-box {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      max-width: 420px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0,0,0,0.15);
      animation: slideUp 0.2s ease;
    }
    .dialog-header {
      display: flex; align-items: center; gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .dialog-icon { font-size: 1.5rem; }
    h3 { margin: 0; color: var(--text-dark); font-size: 1rem; }
    .dialog-body { margin-bottom: 1.5rem; color: var(--text-muted); font-size: 0.9rem; }
    .dialog-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
    .btn-secondary {
      padding: 0.5rem 1.25rem;
      border: 1px solid var(--lavender-200);
      background: white;
      color: var(--text-dark);
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.875rem;
    }
    .btn-danger {
      padding: 0.5rem 1.25rem;
      background: #ef4444;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.875rem;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  `]
})
export class ConfirmDialogComponent {
  @Input() message = 'Are you sure?';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void { this.confirmed.emit(); }
  onCancel(): void { this.cancelled.emit(); }
}
