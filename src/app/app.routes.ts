import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent),
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/shared/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./layouts/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'categories',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/categories/list/categories-list.component').then(m => m.CategoriesListComponent),
          },
          {
            path: 'create',
            loadComponent: () => import('./features/categories/form/categories-form.component').then(m => m.CategoriesFormComponent),
          },
          {
            path: 'edit/:id',
            loadComponent: () => import('./features/categories/form/categories-form.component').then(m => m.CategoriesFormComponent),
          },
        ],
      },
      {
        path: 'signalements',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/signalements/list/signalements-list.component').then(m => m.SignalementsListComponent),
          },
          {
            path: ':id',
            loadComponent: () => import('./features/signalements/detail/signalements-detail.component').then(m => m.SignalementsDetailComponent),
          },
          {
            path: 'map/view',
            loadComponent: () => import('./features/signalements/map/signalements-map.component').then(m => m.SignalementsMapComponent),
          },
        ],
      },
      {
        path: 'interventions',
        children: [
          {
            path: '',
            loadComponent: () => import('./features/interventions/list/interventions-list.component').then(m => m.InterventionsListComponent),
          },
          {
            path: 'create',
            loadComponent: () => import('./features/interventions/form/interventions-form.component').then(m => m.InterventionsFormComponent),
          },
          {
            path: 'edit/:id',
            loadComponent: () => import('./features/interventions/form/interventions-form.component').then(m => m.InterventionsFormComponent),
          },
        ],
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent),
      },
      {
        path: 'statistics',
        loadComponent: () => import('./features/statistics/statistics.component').then(m => m.StatisticsComponent),
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent),
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/login',
  },
];
