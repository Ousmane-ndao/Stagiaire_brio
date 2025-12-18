export interface Statistics {
  period: string;
  totalUsers: number;
  activeUsers: number;
  totalTransactions: number;
  totalAmount: number;
  totalRewardsClaimed: number;
  totalPartners: number;
  averageTransactionValue: number;
  userGrowth: UserGrowthData[];
  transactionTrends: TransactionTrendData[];
  revenueData: RevenueData[];
  topRewards: TopRewardData[];
  topPartners: TopPartnerData[];
}

export interface UserGrowthData {
  date: string;
  newUsers: number;
  totalUsers: number;
  activeUsers: number;
}

export interface TransactionTrendData {
  date: string;
  count: number;
  amount: number;
  completed: number;
  pending: number;
  cancelled: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  fees: number;
  netRevenue: number;
}

export interface TopRewardData {
  rewardId: number;
  title: string;
  redemptions: number;
  pointsUsed: number;
}

export interface TopPartnerData {
  partnerId: number;
  name: string;
  transactions: number;
  revenue: number;
}

export interface DashboardData {
  totalUsers: number;
  activeUsers: number;
  totalTransactions: number;
  recentActivities: RecentActivity[];
  transactionChart: TransactionChartData;
  userRegistrations: UserRegistrationData[];
  quickStats: QuickStat[];
}

export interface RecentActivity {
  id: number;
  type: 'transaction' | 'user' | 'reward' | 'feedback';
  description: string;
  date: string;
  userId?: number;
  amount?: number;
  status?: string;
}

export interface TransactionChartData {
  completed: number;
  pending: number;
  cancelled: number;
  failed: number;
}

export interface UserRegistrationData {
  date: string;
  count: number;
}

export interface QuickStat {
  title: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: string;
  color: string;
}
