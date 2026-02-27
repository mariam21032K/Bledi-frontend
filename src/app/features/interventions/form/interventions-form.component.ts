import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InterventionService } from '../../../services/intervention';
import { SignalementService } from '../../../services/signalement';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-interventions-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container mt-5" style="max-width: 600px;">
      <h2>{{ isEdit ? 'Edit' : 'Create' }} Intervention</h2>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="mb-3">
          <label class="form-label">Signalement *</label>
          <select formControlName="signalementId" class="form-select">
            <option value="">Select Signalement</option>
            <option *ngFor="let sig of signalements" [value]="sig.id">
              {{ sig.title }} ({{ sig.status }})
            </option>
          </select>
        </div>

        <div class="mb-3">
          <label class="form-label">Title *</label>
          <input formControlName="title" class="form-control" type="text" />
        </div>

        <div class="mb-3">
          <label class="form-label">Description</label>
          <textarea formControlName="description" class="form-control" rows="4"></textarea>
        </div>

        <div class="mb-3">
          <label class="form-label">Start Date *</label>
          <input formControlName="startDate" class="form-control" type="datetime-local" />
        </div>

        <div class="mb-3">
          <label class="form-label">Status</label>
          <select formControlName="status" class="form-select">
            <option value="SCHEDULED">Scheduled</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <button type="submit" class="btn btn-primary" [disabled]="form.invalid || loading">
          {{ loading ? 'Saving...' : 'Save' }}
        </button>
        <button type="button" (click)="cancel()" class="btn btn-secondary ms-2">Cancel</button>
      </form>
    </div>
  `,
  styles: [`
    .btn-primary { background-color: #8B5CF6; border-color: #8B5CF6; }
  `]
})
export class InterventionsFormComponent implements OnInit, OnDestroy {
  form: FormGroup;
  isEdit = false;
  loading = false;
  interventionId: number | null = null;
  signalements: any[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private interventionService: InterventionService,
    private signalementService: SignalementService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      signalementId: ['', Validators.required],
      title: ['', Validators.required],
      description: [''],
      startDate: ['', Validators.required],
      status: ['SCHEDULED']
    });
  }

  ngOnInit(): void {
    this.loadSignalements();
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEdit = true;
        this.interventionId = Number(id);
      }
    });
  }

  loadSignalements(): void {
    this.signalementService.getSignalements(1, 100)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.signalements = response.data || [];
        }
      });
  }

  submit(): void {
    if (!this.form.valid) return;
    this.loading = true;
    const data = this.form.value;
    const request = this.isEdit && this.interventionId
      ? this.interventionService.update(this.interventionId, data)
      : this.interventionService.create(data);

    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/interventions']);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/interventions']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
