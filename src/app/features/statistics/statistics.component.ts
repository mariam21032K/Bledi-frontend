import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatisticsService } from '../../services/statistics';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid mt-5">
      <h2>Statistics Dashboard</h2>

      <div *ngIf="loading" class="text-center">
        <p>Loading statistics...</p>
      </div>

      <div *ngIf="!loading" class="row">
        <div class="col-md-3">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Total Signalements</h5>
              <p class="card-text display-4">{{ stats?.totalSignalements | number }}</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Total Interventions</h5>
              <p class="card-text display-4">{{ stats?.totalInterventions | number }}</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Completed</h5>
              <p class="card-text display-4">{{ stats?.completedCount | number }}</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Pending</h5>
              <p class="card-text display-4">{{ stats?.pendingCount | number }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card { margin-bottom: 20px; }
    .display-4 { font-size: 2.5rem; color: #007bff; }
  `]
})
export class StatisticsComponent implements OnInit, OnDestroy {
  stats: any;
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private statisticsService: StatisticsService) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.loading = true;
    this.statisticsService.getDashboardStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          
          this.stats = response.data || response;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
