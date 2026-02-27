import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../../services/category';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-categories-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container mt-5" style="max-width: 600px;">
      <h2>{{ isEdit ? 'Edit' : 'Create' }} Category</h2>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="mb-3">
          <label class="form-label">Name *</label>
          <input formControlName="name" class="form-control" type="text" />
          <small class="text-danger" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">
            Name is required
          </small>
        </div>

        <div class="mb-3">
          <label class="form-label">Description</label>
          <textarea formControlName="description" class="form-control" rows="4"></textarea>
        </div>

        <div class="mb-3 form-check">
          <input formControlName="isActive" class="form-check-input" type="checkbox" />
          <label class="form-check-label">Active</label>
        </div>

        <button type="submit" class="btn btn-primary" [disabled]="form.invalid || loading">
          {{ loading ? 'Saving...' : 'Save' }}
        </button>
        <button type="button" (click)="cancel()" class="btn btn-secondary ms-2">Cancel</button>
      </form>
    </div>
  `,
  styles: [`
    .container { max-width: 600px; }
    .btn-primary { background-color: #8B5CF6; border-color: #8B5CF6; }
    .btn-primary:hover { background-color: #7C3AED; }
  `]
})
export class CategoriesFormComponent implements OnInit, OnDestroy {
  form: FormGroup;
  isEdit = false;
  loading = false;
  categoryId: number | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEdit = true;
        this.categoryId = Number(id);
        this.loadCategory();
      }
    });
  }

  loadCategory(): void {
    if (this.categoryId) {
      this.categoryService.getCategory(this.categoryId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response: any) => {
            const category = response.data;
            this.form.patchValue({
              name: category.name,
              description: category.description,
              isActive: category.isActive
            });
          }
        });
    }
  }

  submit(): void {
    if (!this.form.valid) return;

    this.loading = true;
    const data = this.form.value;

    const request = this.isEdit && this.categoryId
      ? this.categoryService.update(this.categoryId, data)
      : this.categoryService.create(data);

    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/categories']);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/categories']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
