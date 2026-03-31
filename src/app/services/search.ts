import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SearchFilters {
  status?: string;
  priority?: string;
  category?: number;
  dateFrom?: string;
  dateTo?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: any;
  error?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private apiUrl = 'http://localhost:8000/api/search';

  constructor(private http: HttpClient) {}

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
   * Search signalements with advanced filters
   */
  searchSignalements(query: string, filters?: SearchFilters, page: number = 1, limit: number = 20): Observable<SearchResponse> {
    const headers = this.getAuthHeaders();
    let params = new HttpParams()
      .set('q', query)
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters?.status) {
      params = params.set('status', filters.status);
    }
    if (filters?.priority) {
      params = params.set('priority', filters.priority);
    }
    if (filters?.category) {
      params = params.set('category', filters.category.toString());
    }
    if (filters?.dateFrom) {
      params = params.set('dateFrom', filters.dateFrom);
    }
    if (filters?.dateTo) {
      params = params.set('dateTo', filters.dateTo);
    }
    if (filters?.latitude && filters?.longitude) {
      params = params.set('latitude', filters.latitude.toString());
      params = params.set('longitude', filters.longitude.toString());
      if (filters?.radius) {
        params = params.set('radius', filters.radius.toString());
      }
    }
    if (filters?.sortBy) {
      params = params.set('sortBy', filters.sortBy);
    }
    if (filters?.sortOrder) {
      params = params.set('sortOrder', filters.sortOrder);
    }

    return this.http.get<SearchResponse>(`${this.apiUrl}/signalements`, { headers, params });
  }

  /**
   * Get available filters for search
   */
  getFilters(): Observable<SearchResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<SearchResponse>(`${this.apiUrl}/filters`, { headers });
  }
}
