import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { LoadingInterceptor } from '../../core/interceptors/loading.interceptor';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    SidebarComponent,
  ],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css'],
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  isLoading = false;
  private loadingSubscription: Subscription | null = null;

  constructor(private loadingInterceptor: LoadingInterceptor) {}

  ngOnInit(): void {
    this.loadingSubscription = this.loadingInterceptor.requests$.subscribe((count: number) => {
      this.isLoading = count > 0;
    });
  }

  ngOnDestroy(): void {
    this.loadingSubscription?.unsubscribe();
  }
}
