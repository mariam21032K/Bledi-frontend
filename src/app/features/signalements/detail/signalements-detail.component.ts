import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SignalementService } from '../../../services/signalement';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-signalements-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mt-5"  style="max-width: 900px;">
      <button (click)="goBack()" class="btn btn-secondary mb-3">← Back</button>

      <div *ngIf="loading" class="text-center">
        <p>Loading...</p>
      </div>

      <div *ngIf="!loading && signalement">
        <div class="card">
          <div class="card-header">
            <h3>{{ signalement.title }}</h3>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-6">
                <p><strong>Description:</strong> {{ signalement.description }}</p>
                <p><strong>Category:</strong> {{ signalement.category?.name }}</p>
                <p><strong>Status:</strong> <span [ngClass]="getStatusBadge(signalement.status)">{{ signalement.status }}</span></p>
                <p><strong>Priority:</strong> <span [ngClass]="getPriorityBadge(signalement.priority)">{{ signalement.priority }}</span></p>
              </div>
              <div class="col-md-6">
                <p><strong>Location:</strong> {{ signalement.address }}</p>
                <p><strong>Coordinates:</strong> {{ signalement.latitude }}, {{ signalement.longitude }}</p>
                <p><strong>Created:</strong> {{ signalement.createdAt | date:'short' }}</p>
                <p><strong>Updated:</strong> {{ signalement.updatedAt | date:'short' }}</p>
              </div>
            </div>

            <hr />

            <div class="row">
              <div class="col-md-6">
                <p><strong>Media Count:</strong> {{ signalement.mediaCount }}</p>
              </div>
              <div class="col-md-6">
                <p><strong>Interventions:</strong> {{ signalement.interventionCount }}</p>
              </div>
            </div>

            <hr />

            <div>
              <button (click)="updateStatus('IN_PROGRESS')" class="btn btn-warning">Mark In Progress</button>
              <button (click)="updateStatus('RESOLVED')" class="btn btn-success ms-2">Mark Resolved</button>
              <button (click)="updateStatus('REJECTED')" class="btn btn-danger ms-2">Reject</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card { box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .badge { padding: 5px 10px; }
  `]
})
export class SignalementsDetailComponent implements OnInit, OnDestroy {
  signalement: any = null;
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private signalementService: SignalementService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadSignalement(Number(id));
      }
    });
  }

  loadSignalement(id: number): void {
    this.loading = true;
    this.signalementService.getSignalment(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.signalement = response.data;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  updateStatus(status: string): void {
    if (!this.signalement) return;
    this.signalementService.updateStatus(this.signalement.id, status)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.signalement.status = status;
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

  getPriorityBadge(priority: string): string {
    const badges: { [key: string]: string } = {
      'LOW': 'badge bg-info',
      'MEDIUM': 'badge bg-warning',
      'HIGH': 'badge bg-orange',
      'URGENT': 'badge bg-danger'
    };
    return badges[priority] || 'badge bg-secondary';
  }

  goBack(): void {
    this.router.navigate(['/admin/signalements']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
