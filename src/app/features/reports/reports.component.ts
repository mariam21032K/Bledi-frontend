import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsService } from '../../services/reports';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid mt-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>Reports</h2>
        <button (click)="generateReport()" class="btn btn-success">Generate Report</button>
      </div>

      <div *ngIf="loading" class="text-center">
        <p>Loading reports...</p>
      </div>

      <table *ngIf="!loading && reports.length > 0" class="table table-striped">
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Generated Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let report of reports">
            <td>{{ report.title }}</td>
            <td>{{ report.type }}</td>
            <td>{{ report.generatedAt | date:'short' }}</td>
            <td>
              <span [ngClass]="report.status === 'COMPLETED' ? 'badge bg-success' : 'badge bg-warning'">
                {{ report.status }}
              </span>
            </td>
            <td>
              <button (click)="downloadReport(report.id)" class="btn btn-sm btn-info">Download</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div *ngIf="!loading && reports.length === 0" class="alert alert-info">
        No reports available
      </div>
    </div>
  `
})
export class ReportsComponent implements OnInit, OnDestroy {
  reports: any[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private reportsService: ReportsService) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loading = true;
    this.reportsService.getReports()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.reports = response.data || [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  generateReport(): void {
    this.reportsService.generateReport()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.loadReports()
      });
  }

  downloadReport(id: number): void {
    this.reportsService.downloadReport(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: Blob) => {
          const blob = new Blob([response], { type: 'application/pdf' });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `report-${id}.pdf`;
          link.click();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
