import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SignalementService } from '../../../services/signalement';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-signalements-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid mt-5">
      <h2>Signalements Map</h2>
      <div class="alert alert-info">
        <strong>Map View:</strong> Google Maps integration would display signalements here with markers.
        <br/>
        <strong>Note:</strong> Map requires @angular/google-maps and API key configuration.
      </div>

      <div class="row mt-4">
        <div class="col-md-4">
          <h4>Signalements List</h4>
          <div *ngIf="loading" class="text-center">
            <p>Loading...</p>
          </div>
          <div *ngIf="!loading" style="max-height: 500px; overflow-y: auto;">
            <div *ngFor="let sig of signalements" class="card mb-2 p-2">
              <strong>{{ sig.title }}</strong>
              <small class="text-muted">{{ sig.address }}</small>
              <small><span [ngClass]="getStatusBadge(sig.status)">{{ sig.status }}</span></small>
            </div>
          </div>
        </div>
        <div class="col-md-8">
          <div style="background-color: #f0f0f0; height: 500px; display: flex; align-items: center; justify-content: center; border-radius: 5px;">
            <p class="text-center">
              <strong>Google Maps placeholder</strong><br/>
              Once configured, map will display here with:<br/>
              - Markers for all signalements<br/>
              - Clustering for dense areas<br/>
              - Popups on marker click<br/>
              - Heat map view option
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container-fluid { max-width: 1400px; margin: 0 auto; }
    .badge { padding: 5px 10px; }
  `]
})
export class SignalementsMapComponent implements OnInit, OnDestroy {
  signalements: any[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private signalementService: SignalementService) {}

  ngOnInit(): void {
    this.loadSignalements();
  }

  loadSignalements(): void {
    this.loading = true;
    this.signalementService.getSignalements(1, 100)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.signalements = response.data || [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  getStatusBadge(status: string): string {
    const badges: { [key: string]: string } = {
      'NEW': 'badge bg-primary',
      'IN_PROGRESS': 'badge bg-warning',
      'RESOLVED': 'badge bg-success',
      'REJECTED': 'badge bg-danger'
    };
    return badges[status] || 'badge bg-secondary';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
