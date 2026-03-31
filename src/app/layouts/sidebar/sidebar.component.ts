import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Observable } from 'rxjs';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  roles?: string[];
  children?: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent implements OnInit {
  isMobile = false;
  sidebarOpen = false;
  isAdmin$: Observable<boolean>;

  // Web Admin is for ADMIN role only - MUNICIPAL_AGENT users use React Native mobile app
  menuItems: NavItem[] = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
    { label: 'Categories', path: '/admin/categories', icon: '📂' },
    { label: 'Signalements', path: '/admin/signalements', icon: '🚨' },
    { label: 'Interventions', path: '/admin/interventions', icon: '🔧' },
    { label: 'Users', path: '/admin/users', icon: '👥' },
    { label: 'Statistics', path: '/admin/statistics', icon: '📈' },
    { label: 'Reports', path: '/admin/reports', icon: '📄' },
    { label: 'Settings', path: '/admin/settings', icon: '⚙️' },
  ];

  constructor(private authService: AuthService) {
    this.isAdmin$ = this.authService.isAdmin$;
  }

  ngOnInit(): void {
    this.checkMobile();
    window.addEventListener('resize', () => this.checkMobile());
  }

  checkMobile(): void {
    this.isMobile = window.innerWidth < 768;
    if (!this.isMobile) {
      this.sidebarOpen = true;
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    if (this.isMobile) {
      this.sidebarOpen = false;
    }
  }
}
