import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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

  /**
   * Upload media file
   */
  uploadMedia(file: File, signalementId?: number): Observable<MediaResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (signalementId) {
      formData.append('signalementId', signalementId.toString());
    }

    return this.http.post<MediaResponse>(`${this.apiUrl}/upload`, formData);
  }

  /**
   * Download media file
   */
  downloadMedia(mediaId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${mediaId}/download`, {
      responseType: 'blob',
    });
  }

  /**
   * Delete media file
   */
  deleteMedia(mediaId: number): Observable<MediaResponse> {
    return this.http.delete<MediaResponse>(`${this.apiUrl}/${mediaId}`);
  }

  /**
   * Get media files for signalement
   */
  getMediaBySignalement(signalementId: number): Observable<MediaResponse> {
    return this.http.get<MediaResponse>(`${this.apiUrl}/signalement/${signalementId}`);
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
