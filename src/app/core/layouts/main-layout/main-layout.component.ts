import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { LogoutModalComponent } from '../../../shared/components/logout-modal/logout-modal.component';
import { filter } from 'rxjs/operators';
import { Observable } from 'rxjs';

interface NavigationItem {
  label: string;
  icon: string;
  route: string;
  permission?: string;
  children?: NavigationItem[];
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, LogoutModalComponent],
  templateUrl: './main-layout.component.html'
})
export class MainLayoutComponent implements OnInit {
  isSidebarOpen = signal(true);
  currentRoute = signal('');
  isMobile = signal(false);
  modalOpen = signal(false);

  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Écouter les changements de route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute.set(event.url);
      });

    // Détecter la taille d'écran
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }

  private checkScreenSize(): void {
    this.isMobile.set(window.innerWidth < 768);
    if (this.isMobile()) {
      this.isSidebarOpen.set(false);
    }
  }

  toggleSidebar(): void {
    this.isSidebarOpen.set(!this.isSidebarOpen());
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    const result = this.authService.logout();
    if (result instanceof Observable) {
      result.subscribe({
        next: () => this.modalOpen.set(false),
        error: () => this.modalOpen.set(false)
      });
    }
  }

  openLogoutModal(): void {
    this.modalOpen.set(true);
  }

  closeLogoutModal(): void {
    this.modalOpen.set(false);
  }

  confirmLogout(): void {
    const result = this.authService.logout();
    if (result instanceof Observable) {
      result.subscribe({
        next: () => this.modalOpen.set(false),
        error: () => this.modalOpen.set(false)
      });
    } else {
      this.modalOpen.set(false);
    }
  }

  // Navigation principale (éléments essentiels en premier)
  mainNavigation = computed(() => [
    {
      label: 'Tableau de bord',
      icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z',
      route: '/dashboard',
      permission: 'dashboard.read'
    }
  ]);

  // Navigation de gestion des utilisateurs et agences
  managementNavigation = computed(() => [
    {
      label: 'Utilisateurs',
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z',
      route: '/users',
      permission: 'users.read'
    },
    {
      label: 'Partenaires',
      icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
      route: '/partners',
      permission: 'partners.read'
    }
  ]);

  // Navigation des rapports et monitoring
  reportsNavigation = computed(() => [
    {
      label: 'Transactions',
      icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      route: '/transactions',
      permission: 'transactions.read'
    },
    {
      label: 'Récompenses',
      icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1',
      route: '/rewards',
      permission: 'rewards.read'
    },
    {
      label: 'Paiements',
      icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      route: '/payments',
      permission: 'payments.read'
    },
    {
      label: 'Logs',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      route: '/logs',
      permission: 'logs.read'
    },
    {
      label: 'Statistiques',
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      route: '/statistics',
      permission: 'statistics.read'
    },
    {
      label: 'Feedbacks',
      icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
      route: '/feedbacks',
      permission: 'feedbacks.read'
    }
  ]);

  // Navigation système (super admin uniquement)
  systemNavigation = computed(() => [
    {
      label: 'Configuration',
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
      route: '/settings',
      permission: 'settings.read'
    }
  ]);

  // Navigation du profil (en bas)
  profileNavigation = computed(() => [
    {
      label: 'Profil',
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      route: '/profile',
      permission: 'profile.read'
    }
  ]);

  isActiveRoute(route: string): boolean {
    return this.currentRoute().startsWith(route);
  }
}
