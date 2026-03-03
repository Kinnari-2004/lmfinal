import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, retry, throwError } from 'rxjs';
import { Book } from '../models/book.model';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly API = 'http://localhost:3001/api/books';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.API}/detailed`).pipe(
      retry(1),
      catchError(err => throwError(() => err))
    );
  }

  getById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.API}/detailed/${id}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  search(q: string): Observable<Book[]> {
    const params = new HttpParams().set('q', q);
    return this.http.get<Book[]>(`${this.API}/search`, { params }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getAvailable(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.API}/available`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getByCategory(category: string): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.API}/category/${category}`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.API}/categories/list`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getAvailability(id: number): Observable<{ availableCopies: number; totalCopies: number; issuedCopies: number; isAvailable: boolean }> {
    return this.http.get<{ availableCopies: number; totalCopies: number; issuedCopies: number; isAvailable: boolean }>(`${this.API}/${id}/availability`).pipe(
      catchError(err => throwError(() => err))
    );
  }

  create(book: Partial<Book>): Observable<Book> {
    return this.http.post<Book>(`${this.API}/create`, book).pipe(
      catchError(err => throwError(() => err))
    );
  }

  update(id: number, book: Partial<Book>): Observable<Book> {
    return this.http.put<Book>(`${this.API}/${id}/update`, book).pipe(
      catchError(err => throwError(() => err))
    );
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API}/${id}/delete`).pipe(
      catchError(err => throwError(() => err))
    );
  }
}
