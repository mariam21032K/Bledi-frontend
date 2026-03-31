import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Intervention {
  id: number;
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  duration?: number;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  assignedTo?: {
    id: number;
    email: string;
    fullName: string;
  };
  signalement?: {
    id: number;
    title: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface InterventionResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: Intervention | Intervention[] | any;
  error?: string;
  errors?: Record<string, string>;
}

@Injectable({
  providedIn: 'root',
})
export class InterventionService {
  private apiUrl = 'http://localhost:8000/api/interventions';
  private interventionsSubject = new BehaviorSubject<Intervention[]>([]);
  public interventions$ = this.interventionsSubject.asObservable();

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
   * Get all interventions with pagination
   */
  getInterventions(page: number = 1, limit: number = 20): Observable<InterventionResponse> {
    const headers = this.getAuthHeaders();
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<InterventionResponse>(this.apiUrl, { headers, params }).pipe(
      tap(response => {
        if (response.data && Array.isArray(response.data)) {
          this.interventionsSubject.next(response.data);
        } else if (response.data && (response.data as any).interventions) {
          this.interventionsSubject.next((response.data as any).interventions);
        }
      })
    );
  }

  /**
   * Get intervention by ID
   */
  getIntervention(id: number): Observable<InterventionResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<InterventionResponse>(`${this.apiUrl}/${id}`, { headers });
  }

  /**
   * Create new intervention
   */
  create(data: any): Observable<InterventionResponse> {
    const headers = this.getAuthHeaders();
    return this.http.post<InterventionResponse>(this.apiUrl, data, { headers }).pipe(
      tap(response => {
        if (response.success) {
          this.getInterventions().subscribe();
        }
      })
    );
  }

  /**
   * Update intervention
   */
  update(id: number, data: any): Observable<InterventionResponse> {
    const headers = this.getAuthHeaders();
    return this.http.put<InterventionResponse>(`${this.apiUrl}/${id}`, data, { headers }).pipe(
      tap(response => {
        if (response.success) {
          this.getInterventions().subscribe();
        }
      })
    );
  }

  /**
   * Delete intervention
   */
  delete(id: number): Observable<InterventionResponse> {
    const headers = this.getAuthHeaders();
    return this.http.delete<InterventionResponse>(`${this.apiUrl}/${id}`, { headers }).pipe(
      tap(response => {
        if (response.success) {
          this.getInterventions().subscribe();
        }
      })
    );
  }

  /**
   * Get interventions by signalement
   */
  getBySignalement(signalementId: number): Observable<InterventionResponse> {
    const headers = this.getAuthHeaders();
    const params = new HttpParams().set('signalementId', signalementId.toString());
    return this.http.get<InterventionResponse>(this.apiUrl, { headers, params });
  }
}
