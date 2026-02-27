import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private apiUrl = 'http://localhost:8000/api/export';

  constructor(private http: HttpClient) {}

  getReports(): Observable<any> {
    return this.http.get(`${this.apiUrl}`);
  }

  getReport(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  generateReport(): Observable<any> {
    return this.http.post(`${this.apiUrl}/generate`, {});
  }

  downloadReport(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/download`, { responseType: 'blob' });
  }

  deleteReport(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
