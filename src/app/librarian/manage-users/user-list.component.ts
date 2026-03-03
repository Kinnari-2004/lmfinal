import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { User } from '../../models/user.model';
import { AuthService } from '../../auth/auth.service';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { UserDetailComponent } from './user-detail.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, FormsModule, LoadingSpinnerComponent, UserDetailComponent],
  styles: [`
    .search-input {
      flex:1; min-width:200px; padding:0.65rem 1rem;
      border:1.5px solid #e5e7eb; border-radius:12px;
      font-size:0.9rem; font-family:'DM Sans',sans-serif;
      background:white; outline:none; transition:border-color 0.15s;
    }
    .search-input:focus { border-color:#7c3aed; box-shadow:0 0 0 3px rgba(124,58,237,0.1); }
    .filter-select {
      padding:0.65rem 1rem; border:1.5px solid #e5e7eb; border-radius:12px;
      font-size:0.9rem; font-family:'DM Sans',sans-serif; background:white; cursor:pointer; outline:none;
    }
    .filter-select:focus { border-color:#7c3aed; }
    .books-pill {
      font-size:0.75rem; font-weight:600; padding:0.15rem 0.55rem;
      border-radius:999px; white-space:nowrap;
    }
    .books-ok { background:#ede9fe; color:#7c3aed; }
    .books-full { background:#fef3c7; color:#92400e; }
    .fines-pill {
      font-size:0.75rem; font-weight:600; padding:0.15rem 0.55rem;
      border-radius:999px; background:#fef3c7; color:#92400e; white-space:nowrap;
    }
    .row-arrow { color:#a78bfa; font-size:1.1rem; }
    .user-avatar-sm {
      width:36px; height:36px; border-radius:50%; flex-shrink:0;
      background:#c4b5fd; color:#4c1d95;
      display:inline-flex; align-items:center; justify-content:center;
      font-weight:700; font-size:0.85rem; vertical-align:middle; margin-right:0.65rem;
    }
    .user-avatar-sm.inactive { background:#f3f4f6; color:#9ca3af; }
    .name-block { display:inline-block; vertical-align:middle; }
    .row-name { font-weight:600; color:#1e1b4b; font-size:0.875rem; }
    .row-sub { font-size:0.75rem; color:#6b7280; }
  `],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Manage Users</h1>
        <p>{{ filteredUsers.length }} of {{ users.length }} members</p>
      </div>

      @if (error) { <div class="alert-error">{{ error }}</div> }

      @if (loading) {
        <app-loading-spinner />
      } @else {
        <div class="filters-bar">
          <input class="search-input" type="text" placeholder="Search by name, username or email…" [(ngModel)]="searchQuery" />
          <select class="filter-select" [(ngModel)]="roleFilter">
            <option value="">All Roles</option>
            <option value="user">Members</option>
            <option value="librarian">Librarians</option>
          </select>
          <select class="filter-select" [(ngModel)]="statusFilter">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Books</th>
                <th>Unpaid Fines</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (user of filteredUsers; track user.id) {
                <tr (click)="openDetail(user)" style="cursor:pointer;" [ngClass]="{ 'row-inactive': !user.isActive }">
                  <td>
                    <div class="user-avatar-sm" [class.inactive]="!user.isActive">{{ user.fullName.charAt(0).toUpperCase() }}</div>
                    <div class="name-block">
                      <div class="row-name">{{ user.fullName }}</div>
                      <div class="row-sub">{{ '@' + user.username }} · {{ user.email }}</div>
                    </div>
                  </td>
                  <td><span class="role-badge role-{{ user.role }}">{{ user.role }}</span></td>
                  <td>
                    <span class="books-pill"
                      [class.books-full]="user.currentBooksCount >= user.maxBooksAllowed"
                      [class.books-ok]="user.currentBooksCount < user.maxBooksAllowed">
                      {{ user.currentBooksCount }}/{{ user.maxBooksAllowed }}
                    </span>
                  </td>
                  <td>
                    @if (unpaidFines(user) > 0) {
                      <span class="fines-pill">{{ unpaidFines(user) | currency }}</span>
                    } @else {
                      <span style="color:#10b981;font-size:0.85rem;font-weight:600;">✓ Clear</span>
                    }
                  </td>
                  <td>
                    <span class="status-dot" [ngClass]="{ 'active': user.isActive, 'inactive': !user.isActive }">
                      {{ user.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td class="row-arrow">›</td>
                </tr>
              }
              @if (filteredUsers.length === 0) {
                <tr>
                  <td colspan="6" style="text-align:center;color:#6b7280;padding:3rem;font-style:italic;">
                    No users match your search
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (selectedUser) {
      <app-user-detail
        [user]="selectedUser"
        (closed)="closeDetail()"
        (userUpdated)="onUserUpdated()"
      />
    }
  `
})
export class UserListComponent implements OnInit, OnDestroy {
  users: User[] = [];
  selectedUser: User | null = null;
  loading = false;
  error = '';
  searchQuery = '';
  roleFilter = '';
  statusFilter = '';
  private destroy$ = new Subject<void>();

  constructor(private auth: AuthService) {}

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.loading = true;
    this.auth.getUsers().pipe(takeUntil(this.destroy$)).subscribe({
      next: users => { this.users = users; this.loading = false; },
      error: () => { this.error = 'Failed to load users'; this.loading = false; }
    });
  }

  get filteredUsers(): User[] {
    const q = this.searchQuery.toLowerCase();
    return this.users.filter(u => {
      const matchesSearch = !q || u.fullName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesRole = !this.roleFilter || u.role === this.roleFilter;
      const matchesStatus = !this.statusFilter || (this.statusFilter === 'active' ? u.isActive : !u.isActive);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  unpaidFines(user: User): number { return user.totalFines - user.paidFines; }

  openDetail(user: User): void { this.selectedUser = user; }
  closeDetail(): void { this.selectedUser = null; }

  onUserUpdated(): void {
    const id = this.selectedUser?.id;
    this.loadUsers();
    setTimeout(() => {
      if (id) {
        const refreshed = this.users.find(u => u.id === id);
        if (refreshed) this.selectedUser = { ...refreshed };
      }
    }, 600);
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}