import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from './auth/auth.service';
import { RoleDirective } from './shared/role.directive';
import { User } from './models/user.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, RoleDirective],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  menuOpen = false;
  private destroy$ = new Subject<void>();

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.auth.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(u => {
      this.currentUser = u;
    });
  }

  logout(): void {
    this.auth.logout();
    this.menuOpen = false;
    this.router.navigate(['/books']);
  }

  get isLoggedIn(): boolean { return !!this.currentUser; }
  get isLibrarian(): boolean { return this.currentUser?.role === 'librarian'; }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}