import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Issue } from '../models/issue.model';

@Injectable({ providedIn: 'root' })
export class IssueService {
  private readonly API = 'http://localhost:3001/api/issues';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Issue[]> {
    return this.http.get<Issue[]>(this.API).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getUserIssues(userId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.API}/user/${userId}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  borrowBook(bookId: number, userId?: number): Observable<{ message: string; issue: Issue; book: { id: number; title: string } }> {
    const body: { bookId: number; userId?: number } = { bookId };
    if (userId !== undefined) body.userId = userId;
    return this.http.post<{ message: string; issue: Issue; book: { id: number; title: string } }>(this.API, body).pipe(
      catchError(err => throwError(() => err))
    );
  }

  returnBook(issueId: number): Observable<{ message: string; issue: Issue; fine: number; hasFine: boolean }> {
    return this.http.put<{ message: string; issue: Issue; fine: number; hasFine: boolean }>(`${this.API}/${issueId}/return`, {}).pipe(
      catchError(err => throwError(() => err))
    );
  }

  renewBook(issueId: number): Observable<{ message: string; issue: Issue }> {
    return this.http.put<{ message: string; issue: Issue }>(`${this.API}/${issueId}/renew`, {}).pipe(
      catchError(err => throwError(() => err))
    );
  }
}
