import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ExportResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: any;
  error?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private apiUrl = 'http://localhost:8000/api/export';
  private statsUrl = 'http://localhost:8000/api/statistics';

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
   * Export signalements to CSV
   */
  exportSignalementsCSV(filters?: any): Observable<Blob> {
    const headers = this.getAuthHeaders();
    let params = new HttpParams();
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    if (filters?.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get(`${this.apiUrl}/signalements/csv`, {
      headers,
      params,
      responseType: 'blob',
    });
  }

  /**
   * Export signalements to Excel
   */
  exportSignalementsExcel(filters?: any): Observable<Blob> {
    const headers = this.getAuthHeaders();
    let params = new HttpParams();
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    if (filters?.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get(`${this.apiUrl}/signalements/excel`, {
      headers,
      params,
      responseType: 'blob',
    });
  }

  /**
   * Export signalements to PDF
   */
  exportSignalementsPDF(filters?: any): Observable<Blob> {
    const headers = this.getAuthHeaders();
    let params = new HttpParams();
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    if (filters?.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get(`${this.apiUrl}/signalements/pdf`, {
      headers,
      params,
      responseType: 'blob',
    });
  }

  /**
   * Export statistics to PDF
   */
  exportStatisticsPDF(): Observable<Blob> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.apiUrl}/statistics/pdf`, {
      headers,
      responseType: 'blob',
    });
  }

  /**
   * Export statistics to Excel
   */
  exportStatisticsExcel(): Observable<Blob> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.apiUrl}/statistics/excel`, {
      headers,
      responseType: 'blob',
    });
  }

  /**
   * Get dashboard statistics
   */
  getDashboardStats(): Observable<ExportResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ExportResponse>(`${this.statsUrl}/dashboard`, { headers });
  }

  /**
   * Get signalements timeline
   */
  getTimelineStats(days: number = 30): Observable<ExportResponse> {
    const headers = this.getAuthHeaders();
    const params = new HttpParams().set('days', days.toString());
    return this.http.get<ExportResponse>(`${this.statsUrl}/signalements/timeline`, { headers, params });
  }

  /**
   * Get interventions statistics
   */
  getInterventionsStats(): Observable<ExportResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ExportResponse>(`${this.statsUrl}/interventions/stats`, { headers });
  }

  /**
   * Get top signalements
   */
  getTopSignalements(sortBy: string = 'recent', limit: number = 10): Observable<ExportResponse> {
    const headers = this.getAuthHeaders();
    const params = new HttpParams()
      .set('sortBy', sortBy)
      .set('limit', limit.toString());
    return this.http.get<ExportResponse>(`${this.statsUrl}/top-signalements`, { headers, params });
  }

  /**
   * Helper method to download file
   */
  downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}

