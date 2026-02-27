import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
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

  /**
   * Export signalements to CSV
   */
  exportSignalementsCSV(filters?: any): Observable<Blob> {
    let params = new HttpParams();
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    if (filters?.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get(`${this.apiUrl}/signalements/csv`, {
      params,
      responseType: 'blob',
    });
  }

  /**
   * Export signalements to Excel
   */
  exportSignalementsExcel(filters?: any): Observable<Blob> {
    let params = new HttpParams();
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    if (filters?.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get(`${this.apiUrl}/signalements/excel`, {
      params,
      responseType: 'blob',
    });
  }

  /**
   * Export signalements to PDF
   */
  exportSignalementsPDF(filters?: any): Observable<Blob> {
    let params = new HttpParams();
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    if (filters?.status) {
      params = params.set('status', filters.status);
    }

    return this.http.get(`${this.apiUrl}/signalements/pdf`, {
      params,
      responseType: 'blob',
    });
  }

  /**
   * Export statistics to PDF
   */
  exportStatisticsPDF(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/statistics/pdf`, {
      responseType: 'blob',
    });
  }

  /**
   * Export statistics to Excel
   */
  exportStatisticsExcel(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/statistics/excel`, {
      responseType: 'blob',
    });
  }

  /**
   * Get dashboard statistics
   */
  getDashboardStats(): Observable<ExportResponse> {
    return this.http.get<ExportResponse>(`${this.statsUrl}/dashboard`);
  }

  /**
   * Get signalements timeline
   */
  getTimelineStats(days: number = 30): Observable<ExportResponse> {
    const params = new HttpParams().set('days', days.toString());
    return this.http.get<ExportResponse>(`${this.statsUrl}/signalements/timeline`, { params });
  }

  /**
   * Get interventions statistics
   */
  getInterventionsStats(): Observable<ExportResponse> {
    return this.http.get<ExportResponse>(`${this.statsUrl}/interventions/stats`);
  }

  /**
   * Get top signalements
   */
  getTopSignalements(sortBy: string = 'recent', limit: number = 10): Observable<ExportResponse> {
    const params = new HttpParams()
      .set('sortBy', sortBy)
      .set('limit', limit.toString());
    return this.http.get<ExportResponse>(`${this.statsUrl}/top-signalements`, { params });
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

