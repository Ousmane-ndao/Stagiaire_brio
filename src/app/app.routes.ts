import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layouts/main-layout/main-layout.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
  },
  {
    path: 'verify-otp',
    loadComponent: () => import('./features/auth/code-otp/code-otp.component').then(m => m.CodeOtpComponent)
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [RoleGuard],
        data: { permission: 'dashboard.read' }
      },
      {
        path: 'users',
        loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent),
        canActivate: [RoleGuard],
        data: { permission: 'users.read' }
      },
      {
        path: 'transactions',
        loadComponent: () => import('./features/transactions/transactions.component').then(m => m.TransactionsComponent),
        canActivate: [RoleGuard],
        data: { permission: 'transactions.read' }
      },
      {
        path: 'rewards',
        loadComponent: () => import('./features/rewards/rewards.component').then(m => m.RewardsComponent),
        canActivate: [RoleGuard],
        data: { permission: 'rewards.read' }
      },
      {
        path: 'partners',
        loadComponent: () => import('./features/partners/partners.component').then(m => m.PartnersComponent),
        canActivate: [RoleGuard],
        data: { permission: 'partners.read' }
      },
      {
        path: 'payments',
        loadComponent: () => import('./features/payments/payments.component').then(m => m.PaymentsComponent),
        canActivate: [RoleGuard],
        data: { permission: 'payments.read' }
      },
      {
        path: 'logs',
        loadComponent: () => import('./features/logs/logs.component').then(m => m.LogsComponent),
        canActivate: [RoleGuard],
        data: { permission: 'logs.read' }
      },
      {
        path: 'statistics',
        loadComponent: () => import('./features/activity-statistics/activity-statistics.component').then(m => m.ActivityStatisticsComponent),
        canActivate: [RoleGuard],
        data: { permission: 'statistics.read' }
      },
      {
        path: 'feedbacks',
        loadComponent: () => import('./features/feedbacks/feedbacks.component').then(m => m.FeedbacksComponent),
        canActivate: [RoleGuard],
        data: { permission: 'feedbacks.read' }
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent),
        canActivate: [RoleGuard],
        data: { permission: 'settings.read' }
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
        canActivate: [AuthGuard]
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
