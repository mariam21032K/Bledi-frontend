import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface UserData {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  userRole: 'ADMIN' | 'MUNICIPAL_AGENT' | 'CITIZEN';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: UserData | UserData[] | any;
  error?: string;
  errors?: Record<string, string>;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = 'http://localhost:8000/api/users';
  private usersSubject = new BehaviorSubject<UserData[]>([]);
  public users$ = this.usersSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get all users with pagination
   */
  getUsers(page: number = 1, limit: number = 20): Observable<UserResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<UserResponse>(this.apiUrl, { params }).pipe(
      tap(response => {
        if (response.data && (response.data as any).users) {
          this.usersSubject.next((response.data as any).users);
        }
      })
    );
  }

  /**
   * Get user by ID
   */
  getUser(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new user
   */
  createUser(data: any): Observable<UserResponse> {
    return this.http.post<UserResponse>(this.apiUrl, data).pipe(
      tap(response => {
        if (response.success) {
          this.getUsers().subscribe();
        }
      })
    );
  }

  /**
   * Update user
   */
  updateUser(id: number, data: any): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.apiUrl}/${id}`, data).pipe(
      tap(response => {
        if (response.success) {
          this.getUsers().subscribe();
        }
      })
    );
  }

  /**
   * Delete user
   */
  deleteUser(id: number): Observable<UserResponse> {
    return this.http.delete<UserResponse>(`${this.apiUrl}/${id}`).pipe(
      tap(response => {
        if (response.success) {
          this.getUsers().subscribe();
        }
      })
    );
  }
}

