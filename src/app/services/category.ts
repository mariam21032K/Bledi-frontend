import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Category {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: Category | Category[] | any;
  error?: string;
  errors?: Record<string, string>;
}

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiUrl = 'http://localhost:8000/api/categories';
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  public categories$ = this.categoriesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadCategories();
  }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('bledi_token');
    if (!token) {
      console.warn('No auth token found in localStorage');
    }
    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  /**
   * Load all categories
   */
  loadCategories(): void {
    this.getCategories().subscribe();
  }

  /**
   * Get all categories
   */
  getCategories(): Observable<CategoryResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<CategoryResponse>(this.apiUrl, { headers }).pipe(
      tap(response => {
        if (response.data && Array.isArray(response.data)) {
          this.categoriesSubject.next(response.data);
        } else if (response.data && (response.data as any).categories) {
          this.categoriesSubject.next((response.data as any).categories);
        }
      })
    );
  }

  /**
   * Get category by ID
   */
  getCategory(id: number): Observable<CategoryResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<CategoryResponse>(`${this.apiUrl}/${id}`, { headers });
  }

  /**
   * Create new category
   */
  create(data: any): Observable<CategoryResponse> {
    const headers = this.getAuthHeaders();
    return this.http.post<CategoryResponse>(this.apiUrl, data, { headers }).pipe(
      tap(response => {
        if (response.success) {
          this.loadCategories();
        }
      })
    );
  }

  /**
   * Update category
   */
  update(id: number, data: any): Observable<CategoryResponse> {
    const headers = this.getAuthHeaders();
    return this.http.put<CategoryResponse>(`${this.apiUrl}/${id}`, data, { headers }).pipe(
      tap(response => {
        if (response.success) {
          this.loadCategories();
        }
      })
    );
  }

  /**
   * Delete category
   */
  delete(id: number): Observable<CategoryResponse> {
    const headers = this.getAuthHeaders();
    return this.http.delete<CategoryResponse>(`${this.apiUrl}/${id}`, { headers }).pipe(
      tap(response => {
        if (response.success) {
          this.loadCategories();
        }
      })
    );
  }
}
