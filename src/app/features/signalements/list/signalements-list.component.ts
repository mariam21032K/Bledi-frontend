import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { SignalementService } from '../../../services/signalement';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-signalements-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container-fluid mt-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>Signalements</h2>
        <div>
          <input type="text" placeholder="Search..." [(ngModel)]="searchTerm" class="form-control" style="width: 300px; display: inline-block;" />
          <select [(ngModel)]="statusFilter" class="form-select ms-2" style="width: 200px; display: inline-block;">
            <option value="">All Status</option>
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      <div *ngIf="loading" class="text-center">
        <p>Loading signalements...</p>
      </div>

      <table *ngIf="!loading && signalements.length > 0" class="table table-striped table-hover">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Location</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let sig of signalements">
            <td>{{ sig.title }}</td>
            <td>{{ sig.category?.name }}</td>
            <td>
              <span [ngClass]="getStatusBadge(sig.status)">
                {{ sig.status }}
              </span>
            </td>
            <td>
              <span [ngClass]="getPriorityBadge(sig.priority)">
                {{ sig.priority }}
              </span>
            </td>
            <td>{{ sig.address }}</td>
            <td>{{ sig.createdAt | date:'short' }}</td>
            <td>
              <a [routerLink]="['/admin/signalements', sig.id]" class="btn btn-sm btn-info">View</a>
              <button (click)="delete(sig.id)" class="btn btn-sm btn-danger ms-1">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div *ngIf="!loading && signalements.length === 0" class="alert alert-info">
        No signalements found
      </div>
    </div>
  `,
  styles: [`
    .container-fluid { max-width: 1400px; margin: 0 auto; }
    .badge { padding: 5px 10px; }
  `]
})
export class SignalementsListComponent implements OnInit, OnDestroy {
  signalements: any[] = [];
  loading = false;
  searchTerm = '';
  statusFilter = '';
  private destroy$ = new Subject<void>();

  constructor(
    private signalementService: SignalementService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadSignalements();
  }

  loadSignalements(): void {
    this.loading = true;
    this.signalementService.getSignalements(1, 50, {
      status: this.statusFilter || undefined
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        this.signalements = response.data || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  delete(id: number): void {
    if (confirm('Are you sure?')) {
      this.signalementService.delete(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => this.loadSignalements()
        });
    }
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

  getPriorityBadge(priority: string): string {
    const badges: { [key: string]: string } = {
      'LOW': 'badge bg-info',
      'MEDIUM': 'badge bg-warning',
      'HIGH': 'badge bg-orange',
      'URGENT': 'badge bg-danger'
    };
    return badges[priority] || 'badge bg-secondary';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
