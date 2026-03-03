import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <h1>404</h1>
      <p>Page not found</p>
      <a routerLink="/books" class="btn-primary">Go to Library</a>
    </div>
  `,
  styles: [`.not-found{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60vh;gap:1rem;} h1{font-size:5rem;color:var(--primary);margin:0;} p{color:var(--text-muted);font-size:1.25rem;}`]
})
export class NotFoundComponent {}
