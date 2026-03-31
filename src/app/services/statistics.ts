import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface DashboardStats {
  totalSignalements: number;
  resolvedSignalements: number;
  inProgressSignalements: number;
  newSignalements: number;
  rejectedSignalements: number;
  totalInterventions: number;
  completedInterventions: number;
  scheduledInterventions: number;
  totalCategories: number;
  averageResolutionTime: number;
  totalUsers: number;
  activeUsers: number;
}

export interface TimelineData {
  date: string;
  count: number;
}

export interface InterventionsStats {
  totalInterventions: number;
  completedInterventions: number;
  inProgressInterventions: number;
  scheduledInterventions: number;
  averageDuration: number;
}

export interface CategoryStats {
  categoryId: number;
  categoryName: string;
  count: number;
  percentage: number;
}

export interface StatusStats {
  status: string;
  count: number;
  percentage: number;
}

export interface StatisticsResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: any;
  error?: string;
}

@Injectable({
  providedIn: 'root',
})
export class StatisticsService {
  private apiUrl = 'http://localhost:8000/api/statistics';
  private dashboardStatsSubject = new BehaviorSubject<DashboardStats | null>(null);
  private timelineStatsSubject = new BehaviorSubject<TimelineData[]>([]);

  public dashboardStats$ = this.dashboardStatsSubject.asObservable();
  public timelineStats$ = this.timelineStatsSubject.asObservable();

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
   * Get dashboard overview statistics
   */
 getDashboardStats(): Observable<StatisticsResponse> {
  const headers = this.getAuthHeaders();
  return this.http.get<StatisticsResponse>(
    `${this.apiUrl}/dashboard`,
    { headers }
  ).pipe(
    tap(response => {
      if (response.success && response.data) {
        console.log('Dashboard stats loaded successfully:', response.data);
      }
    })
  );
}

  /**
   * Get signalements timeline (last N days)
   */
  getTimelineStats(days: number = 30): Observable<StatisticsResponse> {
    const headers = this.getAuthHeaders();
    const params = new HttpParams().set('days', days.toString());
    return this.http.get<StatisticsResponse>(`${this.apiUrl}/signalements/timeline`, { headers, params }).pipe(
      tap(response => {
        if (response.success && response.data && Array.isArray(response.data)) {
          this.timelineStatsSubject.next(response.data);
        }
      })
    );
  }

  /**
   * Get interventions statistics
   */
  getInterventionsStats(): Observable<StatisticsResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<StatisticsResponse>(`${this.apiUrl}/interventions/stats`, { headers });
  }

  /**
   * Get top signalements
   */
  getTopSignalements(sortBy: string = 'recent', limit: number = 10): Observable<StatisticsResponse> {
    const headers = this.getAuthHeaders();
    const params = new HttpParams()
      .set('sortBy', sortBy)
      .set('limit', limit.toString());
    return this.http.get<StatisticsResponse>(`${this.apiUrl}/top-signalements`, { headers, params });
  }

  /**
   * Get statistics by category
   */
  getCategoryStats(): Observable<StatisticsResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<StatisticsResponse>(`${this.apiUrl}/categories`, { headers });
  }

  /**
   * Get statistics by status
   */
  getStatusStats(): Observable<StatisticsResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<StatisticsResponse>(`${this.apiUrl}/status`, { headers });
  }
}
