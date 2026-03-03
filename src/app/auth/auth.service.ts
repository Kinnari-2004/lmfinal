import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user.model';
import { Observable, BehaviorSubject, tap, catchError, throwError } from 'rxjs';
import { Issue } from '../models/issue.model';

export interface UserStats {
  totalBorrowed: number;
  currentlyBorrowed: number;
  returned: number;
  overdue: number;
  totalFines: number;
  paidFines: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = 'http://localhost:3001/api/auth';
  private readonly TOKEN_KEY = 'lib_token';
  private readonly USER_KEY = 'lib_user';

  private currentUserSubject = new BehaviorSubject<User | null>(this.loadUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) { }

  private loadUser(): User | null {
    const stored = localStorage.getItem(this.USER_KEY);
    return stored ? JSON.parse(stored) : null;
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get token(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>('http://localhost:3001/api/users').pipe(
      catchError(err => throwError(() => err))
    );
  }

  getUser(userId: number): Observable<User> {
    return this.http.get<User>(`http://localhost:3001/api/users/${userId}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  updateUser(userId: number, data: Partial<User>): Observable<User> {
    return this.http.put<User>(`http://localhost:3001/api/users/${userId}`, data).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/users/:id/issues — full borrowing history (librarian only) */
  getUserIssueHistory(userId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`http://localhost:3001/api/users/${userId}/issues`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  /** GET /api/users/:id/stats — borrowing statistics (librarian only) */
  getUserStats(userId: number): Observable<UserStats> {
    return this.http.get<UserStats>(`http://localhost:3001/api/users/${userId}/stats`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  isLibrarian(): boolean {
    return this.currentUser?.role === 'librarian';
  }

  login(username: string, password: string): Observable<{ message: string; token: string; user: User }> {
    return this.http.post<{ message: string; token: string; user: User }>(`${this.API}/login`, { username, password }).pipe(
      tap(res => {
        localStorage.setItem(this.TOKEN_KEY, res.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
        this.currentUserSubject.next(res.user);
      })
    );
  }

  register(data: { username: string; email: string; password: string; fullName?: string; phone?: string; address?: string }): Observable<{ message: string; token: string; user: User }> {
    return this.http.post<{ message: string; token: string; user: User }>(`${this.API}/register`, data).pipe(
      tap(res => {
        localStorage.setItem(this.TOKEN_KEY, res.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
        this.currentUserSubject.next(res.user);
      })
    );
  }

  logout(): void {
    this.http.post(`${this.API}/logout`, {}).subscribe({ error: () => { } });
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
  }

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.API}/profile`);
  }

  updateProfile(data: Partial<User & { password: string }>): Observable<{ message: string; user: User }> {
    return this.http.put<{ message: string; user: User }>(`${this.API}/profile`, data).pipe(
      tap(res => {
        localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
        this.currentUserSubject.next(res.user);
      })
    );
  }


}
