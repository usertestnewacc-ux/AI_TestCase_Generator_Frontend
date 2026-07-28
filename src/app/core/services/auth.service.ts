import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';
import { LoginRequestDto, RegisterRequestDto, AuthResponseDto, UserProfileDto } from '../models/auth.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<UserProfileDto | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) { 
    this.loadUserFromToken();
  }

  public get currentUserValue(): UserProfileDto | null {
    return this.currentUserSubject.value;
  }

  register(data: RegisterRequestDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/register`, data);
  }

  login(data: LoginRequestDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.apiUrl}/login`, data).pipe(
      tap(response => {
        if (response.success && response.token) {
          localStorage.setItem('token', response.token);
          if (response.user) {
            this.currentUserSubject.next(response.user);
          }
        }
      }),
      catchError((error: HttpErrorResponse | string) => {
        const errorMessage = typeof error === 'string'
          ? error
          : error.error?.message || error.error?.error || error.statusText || 'Login failed. Please try again.';
        return throwError(() => errorMessage);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
  }

  getProfile(): Observable<UserProfileDto> {
    return this.http.get<UserProfileDto>(`${this.apiUrl}/profile`).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  private loadUserFromToken() {
    const token = this.getToken();
    if (token) {
      this.getProfile().subscribe({
        error: () => this.logout() // invalid token
      });
    }
  }
}
