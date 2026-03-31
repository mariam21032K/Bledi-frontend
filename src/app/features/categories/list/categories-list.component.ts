import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../../services/category';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-categories-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mt-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>Categories</h2>
        <a routerLink="/admin/categories/create" class="btn btn-add-category">
          + Add Category
        </a>
      </div>

      <div *ngIf="loading" class="text-center">
        <p>Loading categories...</p>
      </div>

      <div *ngIf="!loading && categories.length === 0" class="alert alert-info">
        No categories yet. <a routerLink="/admin/categories/create">Create one</a>
      </div>

      <table *ngIf="!loading && categories.length > 0" class="table table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let category of categories">
            <td>{{ category.name }}</td>
            <td>{{ category.description | slice:0:50 }}</td>
            <td>
              <span [ngClass]="category.isActive ? 'badge bg-success' : 'badge bg-danger'">
                {{ category.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>
              <a [routerLink]="['/admin/categories/edit', category.id]" class="btn btn-sm btn-warning">Edit</a>
              <button (click)="delete(category.id)" class="btn btn-sm btn-danger ms-2">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .container { max-width: 1200px; }
    .btn-add-category { 
      background-color: #ff6b6b; 
      color: white;
      border-color: #ff6b6b;
      padding: 8px 16px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      transition: all 0.3s ease;
      display: inline-block;
    }
    .btn-add-category:hover { 
      background-color: #e55555;
      border-color: #e55555;
      transform: translateY(-2px);
      box-shadow: 0 2px 8px rgba(255, 107, 107, 0.3);
    }
  `]
})
export class CategoriesListComponent implements OnInit, OnDestroy {
  categories: any[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.categoryService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.categories = response.data || [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  delete(id: number): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.delete(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadCategories();
          }
        });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
