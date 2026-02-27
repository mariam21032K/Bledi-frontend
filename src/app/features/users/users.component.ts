import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid mt-5">
      <h2>Users Management</h2>

      <div *ngIf="loading" class="text-center">
        <p>Loading users...</p>
      </div>

      <table *ngIf="!loading && users.length > 0" class="table table-striped">
        <thead>
          <tr>
            <th>Email</th>
            <th>Name</th>
            <th>Role</th>
            <th>Status</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let user of users">
            <td>{{ user.email }}</td>
            <td>{{ user.firstName }} {{ user.lastName }}</td>
            <td>{{ user.roles?.join(', ') }}</td>
            <td>
              <span [ngClass]="user.isActive ? 'badge bg-success' : 'badge bg-danger'">
                {{ user.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>{{ user.createdAt | date:'short' }}</td>
          </tr>
        </tbody>
      </table>

      <div *ngIf="!loading && users.length === 0" class="alert alert-info">
        No users found
      </div>
    </div>
  `
})
export class UsersComponent implements OnInit, OnDestroy {
  users: any[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.users = response.data || [];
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
