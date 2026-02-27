import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { InterventionService } from '../../../services/intervention';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-interventions-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container-fluid mt-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>Interventions</h2>
        <a routerLink="/admin/interventions/create" class="btn btn-primary">
          + New Intervention
        </a>
      </div>

      <div *ngIf="loading" class="text-center">
        <p>Loading interventions...</p>
      </div>

      <table *ngIf="!loading && interventions.length > 0" class="table table-striped">
        <thead>
          <tr>
            <th>Title</th>
            <th>Signalement</th>
            <th>Status</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let intervention of interventions">
            <td>{{ intervention.title }}</td>
            <td>{{ intervention.signalement?.title }}</td>
            <td>
              <span [ngClass]="getStatusBadge(intervention.status)">
                {{ intervention.status }}
              </span>
            </td>
            <td>{{ intervention.startDate | date:'short' }}</td>
            <td>{{ intervention.endDate | date:'short' }}</td>
            <td>
              <a [routerLink]="['/admin/interventions/edit', intervention.id]" class="btn btn-sm btn-warning">Edit</a>
              <button (click)="delete(intervention.id)" class="btn btn-sm btn-danger ms-1">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div *ngIf="!loading && interventions.length === 0" class="alert alert-info">
        No interventions yet
      </div>
    </div>
  `,
  styles: [`
    .badge { padding: 5px 10px; }
  `]
})
export class InterventionsListComponent implements OnInit, OnDestroy {
  interventions: any[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private interventionService: InterventionService) {}

  ngOnInit(): void {
    this.loadInterventions();
  }

  loadInterventions(): void {
    this.loading = true;
    this.interventionService.getInterventions()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.interventions = response.data || [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  delete(id: number): void {
    if (confirm('Are you sure?')) {
      this.interventionService.delete(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => this.loadInterventions()
        });
    }
  }

  getStatusBadge(status: string): string {
    const badges: { [key: string]: string } = {
      'SCHEDULED': 'badge bg-info',
      'IN_PROGRESS': 'badge bg-warning',
      'COMPLETED': 'badge bg-success',
      'CANCELLED': 'badge bg-danger'
    };
    return badges[status] || 'badge bg-secondary';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
