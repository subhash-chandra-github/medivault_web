import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface AuthUser {
  name: string;
  email: string;
}

interface AuthResponse {
  token: string;
  name: string;
  email: string;
}

const TOKEN_KEY = 'mv_token';
const USER_KEY  = 'mv_current_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private readonly API = `${environment.apiBaseUrl}/auth`;

  currentUser = signal<AuthUser | null>(this.loadUser());
  isLoggedIn  = computed(() => this.currentUser() !== null);

  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(email: string, password: string): Observable<void> {
    return this.http.post<AuthResponse>(`${this.API}/login`, { email, password }).pipe(
      tap(res => this.setSession(res)),
      map(() => void 0),
      catchError(this.handleError)
    );
  }

  register(name: string, email: string, password: string): Observable<void> {
    return this.http.post<AuthResponse>(`${this.API}/register`, { name, email, password }).pipe(
      tap(res => this.setSession(res)),
      map(() => void 0),
      catchError(this.handleError)
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  initials(): string {
    const name = this.currentUser()?.name ?? '';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    const user: AuthUser = { name: res.name, email: res.email };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUser.set(user);
  }

  private loadUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    const message =
      err.status === 0   ? 'Cannot reach the server. Is the backend running?' :
      err.status === 401 ? 'Invalid email or password.' :
      err.status === 409 ? 'An account with this email already exists.' :
      err.error?.message ?? 'Something went wrong. Please try again.';
    return throwError(() => new Error(message));
  }
}
