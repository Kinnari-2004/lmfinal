import { Routes } from '@angular/router';

export const librarianRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'books',
        loadComponent: () => import('./manage-books/book-list-admin.component').then(m => m.BookListAdminComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./manage-users/user-list.component').then(m => m.UserListComponent)
      }
    ]
  }
];
