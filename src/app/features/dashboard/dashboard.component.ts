import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalTransactions: number;
  totalRevenue: number;
  newUsersThisMonth: number;
  pendingTransactions: number;
}

interface RecentActivity {
  id: number;
  type: 'user' | 'transaction' | 'reward' | 'partner';
  description: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  isLoading = signal(true);
  stats = signal<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalTransactions: 0,
    totalRevenue: 0,
    newUsersThisMonth: 0,
    pendingTransactions: 0
  });

  recentActivities = signal<RecentActivity[]>([]);

  // Mock data
  private mockStats: DashboardStats = {
    totalUsers: 1247,
    activeUsers: 892,
    totalTransactions: 3456,
    totalRevenue: 125430.50,
    newUsersThisMonth: 89,
    pendingTransactions: 23
  };

  private mockActivities: RecentActivity[] = [
          {
            id: 1,
      type: 'user',
      description: 'Nouvel utilisateur inscrit : Marie Dubois',
      timestamp: '2024-01-22T10:30:00Z',
      status: 'success'
          },
          {
            id: 2,
      type: 'transaction',
      description: 'Transaction de 98 250 FCFA effectuée par Jean Martin',
      timestamp: '2024-01-22T09:15:00Z',
      status: 'success'
          },
          {
            id: 3,
            type: 'reward',
      description: 'Récompense distribuée : 50 points à Sophie Durand',
      timestamp: '2024-01-22T08:45:00Z',
      status: 'success'
          },
          {
            id: 4,
      type: 'partner',
      description: 'Nouveau partenaire ajouté : Restaurant Le Bistrot',
      timestamp: '2024-01-22T08:00:00Z',
      status: 'success'
          },
          {
            id: 5,
            type: 'transaction',
      description: 'Transaction échouée : Pierre Bernard (solde insuffisant)',
      timestamp: '2024-01-22T07:30:00Z',
      status: 'error'
    }
  ];

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.isLoading.set(true);
    
    // Simulation d'un appel API
    setTimeout(() => {
      this.stats.set(this.mockStats);
      this.recentActivities.set(this.mockActivities);
      this.isLoading.set(false);
    }, 1000);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getCurrentTime(): string {
    const now = new Date();
    return now.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  getActivityIcon(type: string): string {
    const icons: Record<string, string> = {
      'user': 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z',
      'transaction': 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      'reward': 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1',
      'partner': 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
    };
    return icons[type] || icons['user'];
  }

  getActivityColor(status: string): string {
    const colors: Record<string, string> = {
      'success': 'text-green-600 bg-green-100',
      'warning': 'text-yellow-600 bg-yellow-100',
      'error': 'text-red-600 bg-red-100'
    };
    return colors[status] || colors['success'];
  }

  exportData(): void {
    const data = {
      stats: this.stats(),
      activities: this.recentActivities(),
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard_export_${new Date().getTime()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}