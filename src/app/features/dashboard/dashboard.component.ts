import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatisticsService, DashboardStats } from '../../services/statistics';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  stats: DashboardStats = {
    totalSignalements: 0,
    resolvedSignalements: 0,
    inProgressSignalements: 0,
    newSignalements: 0,
    rejectedSignalements: 0,
    totalInterventions: 0,
    completedInterventions: 0,
    scheduledInterventions: 0,
    totalCategories: 0,
    averageResolutionTime: 0,
    totalUsers: 0,
    activeUsers: 0,
  };
  
  loading = true;
  error = '';
  private destroy$ = new Subject<void>();

  constructor(private statisticsService: StatisticsService) {}

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.loading = true;
    this.error = '';
    
    this.statisticsService
      .getDashboardStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            // Map API response to dashboard stats
            this.stats = {
              totalSignalements: response.data.totalSignalements || 0,
              resolvedSignalements: response.data.resolvedSignalements || 0,
              inProgressSignalements: response.data.inProgressSignalements || 0,
              newSignalements: response.data.newSignalements || 0,
              rejectedSignalements: response.data.rejectedSignalements || 0,
              totalInterventions: response.data.totalInterventions || 0,
              completedInterventions: response.data.completedInterventions || 0,
              scheduledInterventions: response.data.scheduledInterventions || 0,
              totalCategories: response.data.totalCategories || 0,
              averageResolutionTime: response.data.averageResolutionTime || 0,
              totalUsers: response.data.totalUsers || 0,
              activeUsers: response.data.activeUsers || 0,
            };
          } else {
            // Show stats even if API call fails (display zeros)
            this.stats = {
              totalSignalements: 0,
              resolvedSignalements: 0,
              inProgressSignalements: 0,
              newSignalements: 0,
              rejectedSignalements: 0,
              totalInterventions: 0,
              completedInterventions: 0,
              scheduledInterventions: 0,
              totalCategories: 0,
              averageResolutionTime: 0,
              totalUsers: 0,
              activeUsers: 0,
            };
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Failed to load dashboard statistics:', err);
          // Show empty stats instead of error
          this.stats = {
            totalSignalements: 0,
            resolvedSignalements: 0,
            inProgressSignalements: 0,
            newSignalements: 0,
            rejectedSignalements: 0,
            totalInterventions: 0,
            completedInterventions: 0,
            scheduledInterventions: 0,
            totalCategories: 0,
            averageResolutionTime: 0,
            totalUsers: 0,
            activeUsers: 0,
          };
          this.loading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
