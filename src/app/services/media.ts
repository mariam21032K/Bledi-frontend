import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MediaFile {
  id: number;
  url: string;
  type: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  mimeType: string;
  size: number;
  createdAt: string;
  signalementId?: number;
}

export interface MediaResponse {
  success: boolean;
  code?: string;
  timestamp?: string;
  data?: MediaFile | MediaFile[] | any;
  error?: string;
  errors?: Record<string, string>;
}

@Injectable({
  providedIn: 'root',
})
export class MediaService {
  private apiUrl = 'http://localhost:8000/api/media';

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
   * Upload media file
   */
  uploadMedia(file: File, signalementId?: number): Observable<MediaResponse> {
    const headers = this.getAuthHeaders();
    const formData = new FormData();
    formData.append('file', file);
    if (signalementId) {
      formData.append('signalementId', signalementId.toString());
    }

    return this.http.post<MediaResponse>(`${this.apiUrl}/upload`, formData, { headers });
  }

  /**
   * Download media file
   */
  downloadMedia(mediaId: number): Observable<Blob> {
    const headers = this.getAuthHeaders();
    return this.http.get(`${this.apiUrl}/${mediaId}/download`, {
      headers,
      responseType: 'blob',
    });
  }

  /**
   * Delete media file
   */
  deleteMedia(mediaId: number): Observable<MediaResponse> {
    const headers = this.getAuthHeaders();
    return this.http.delete<MediaResponse>(`${this.apiUrl}/${mediaId}`, { headers });
  }

  /**
   * Get media files for signalement
   */
  getMediaBySignalement(signalementId: number): Observable<MediaResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<MediaResponse>(`${this.apiUrl}/signalement/${signalementId}`, { headers });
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
