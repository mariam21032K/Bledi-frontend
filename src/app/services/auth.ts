import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';

export interface AuthResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    roles: string[];
    userRole?: string;
    language?: string;
    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string;
    token?: string;
  };
  error?: string;
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  userRole: string;
  language: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:8000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private isAdminSubject = new BehaviorSubject<boolean>(false);
  public isAdmin$ = this.isAdminSubject.asObservable();
  // Note: MUNICIPAL_AGENT users use React Native mobile app, not this web admin

  private tokenKey = 'bledi_token';
  private userKey = 'bledi_user';

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.loadStoredUser();
  }

  /**
   * Load user from localStorage on service initialization
   */
  private loadStoredUser(): void {
    // Only access localStorage in browser environment
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const storedToken = localStorage.getItem(this.tokenKey);
    const storedUser = localStorage.getItem(this.userKey);

    if (storedToken && storedUser) {
      try {
        const user = JSON.parse(storedUser) as User;
        this.currentUserSubject.next(user);
        this.isAuthenticatedSubject.next(true);
        this.isAdminSubject.next(user.userRole === 'ADMIN');
      } catch (e) {
        this.logout();
      }
    }
  }

  /**
   * Login user with email and password
   */
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(response => {
        if (response.success && response.data) {
          const user: User = {
            id: response.data.id,
            email: response.data.email,
            firstName: response.data.firstName,
            lastName: response.data.lastName,
            roles: response.data.roles || [],
            userRole: response.data.userRole || 'CITIZEN',
            language: response.data.language || 'en',
            isActive: response.data.isActive ?? true,
            createdAt: response.data.createdAt || '',
            updatedAt: response.data.updatedAt || '',
          };

          // Store token and user (only in browser)
          if (isPlatformBrowser(this.platformId)) {
            if (response.data.token) {
              localStorage.setItem(this.tokenKey, response.data.token);
            }
            localStorage.setItem(this.userKey, JSON.stringify(user));
          }

          // Update subjects
          this.currentUserSubject.next(user);
          this.isAuthenticatedSubject.next(true);
          this.isAdminSubject.next(user.userRole === 'ADMIN');
        }
      })
    );
  }

  /**
   * Register a new user
   */
  register(firstName: string, lastName: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, {
      firstName,
      lastName,
      email,
      password,
    }).pipe(
      tap(response => {
        if (response.success) {
          // Auto-login after registration
          this.login(email, password).subscribe();
        }
      })
    );
  }

  /**
   * Logout user
   */
  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
    }
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    this.isAdminSubject.next(false);
    this.router.navigate(['/login']);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Get stored token
   */
  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Check if user has a specific role
   */
  hasRole(role: string): boolean {
    const user = this.currentUserSubject.value;
    return user ? user.roles.includes(role) : false;
  }

  /**
   * Check if user is admin
   */
  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user ? user.userRole === 'ADMIN' : false;
  }

  // MUNICIPAL_AGENT users access React Native mobile app instead
  // This web admin is for ADMIN role only

  /**
   * Get authorization headers
   */
  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    });
  }

  /**
   * Refresh authentication token
   */
  refreshToken(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, {});
  }
}
