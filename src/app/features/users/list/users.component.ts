import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mt-5">
      <h2>Users</h2>
      <p>No users feature implemented yet.</p>
    </div>
  `,
  styleUrls: ['./users.component.css']
})
export class UsersComponent {}
