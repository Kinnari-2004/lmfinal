import { Routes } from '@angular/router';
import { authGuard } from './auth/guards/auth.guard';
import { librarianGuard } from './auth/guards/librarian.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/books', pathMatch: 'full' },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: 'books',
    loadChildren: () => import('./books/books.routes').then(m => m.booksRoutes)
  },
  {
    path: 'my-books',
    canActivate: [authGuard],
    loadComponent: () => import('./my-books/my-books.component').then(m => m.MyBooksComponent)
  },
  {
    path: 'librarian',
    canActivate: [librarianGuard],
    loadChildren: () => import('./librarian/librarian.routes').then(m => m.librarianRoutes)
  },
  {
    path: '**',
    loadComponent: () => import('./not-found.component').then(m => m.NotFoundComponent)
  }
];
