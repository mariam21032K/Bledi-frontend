import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Signalement {
  id: number;
  title: string;
  description: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  latitude: number;
  longitude: number;
  address: string;
  category: {
    id: number;
    name: string;
  };
  user: {
    id: number;
    email: string;
    fullName: string;
  };
  mediaCount: number;
  interventionCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface SignalementResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: Signalement | Signalement[] | any;
  error?: string;
  errors?: Record<string, string>;
}

@Injectable({
  providedIn: 'root',
})
export class SignalementService {
  private apiUrl = 'http://localhost:8000/api/signalements';
  private signalementsSubject = new BehaviorSubject<Signalement[]>([]);
  public signalements$ = this.signalementsSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get all signalements with pagination
   */
  getSignalements(page: number = 1, limit: number = 20, filters?: any): Observable<SignalementResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters?.status) {
      params = params.set('status', filters.status);
    }
    if (filters?.priority) {
      params = params.set('priority', filters.priority);
    }
    if (filters?.category) {
      params = params.set('category', filters.category);
    }

    return this.http.get<SignalementResponse>(this.apiUrl, { params }).pipe(
      tap(response => {
        if (response.data && Array.isArray(response.data)) {
          this.signalementsSubject.next(response.data);
        } else if (response.data && (response.data as any).signalements) {
          this.signalementsSubject.next((response.data as any).signalements);
        }
      })
    );
  }

  /**
   * Get signalement by ID
   */
  getSignalment(id: number): Observable<SignalementResponse> {
    return this.http.get<SignalementResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new signalement
   */
  create(data: any): Observable<SignalementResponse> {
    return this.http.post<SignalementResponse>(this.apiUrl, data).pipe(
      tap(response => {
        if (response.success) {
          this.getSignalements().subscribe();
        }
      })
    );
  }

  /**
   * Update signalement
   */
  update(id: number, data: any): Observable<SignalementResponse> {
    return this.http.put<SignalementResponse>(`${this.apiUrl}/${id}`, data).pipe(
      tap(response => {
        if (response.success) {
          this.getSignalements().subscribe();
        }
      })
    );
  }

  /**
   * Delete signalement
   */
  delete(id: number): Observable<SignalementResponse> {
    return this.http.delete<SignalementResponse>(`${this.apiUrl}/${id}`).pipe(
      tap(response => {
        if (response.success) {
          this.getSignalements().subscribe();
        }
      })
    );
  }

  /**
   * Update signalement status (for municipal agents)
   */
  updateStatus(id: number, status: string): Observable<SignalementResponse> {
    return this.http.patch<SignalementResponse>(`${this.apiUrl}/${id}/status`, { status }).pipe(
      tap(response => {
        if (response.success) {
          this.getSignalements().subscribe();
        }
      })
    );
  }
}

