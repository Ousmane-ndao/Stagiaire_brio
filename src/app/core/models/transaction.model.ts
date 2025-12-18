export interface Transaction {
  id: number;
  userId: number;
  type: 'transfer' | 'payment' | 'reward' | 'refund';
  amount: number;
  currency: 'XOF' | 'EUR' | 'USD';
  date: string;
  status: 'pending' | 'completed' | 'cancelled' | 'failed';
  recipientId?: number;
  description?: string;
  fees?: number;
  reference?: string;
  metadata?: Record<string, any>;
}

export interface TransactionFilter {
  userId?: number;
  type?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
}

export interface TransactionStats {
  total: number;
  completed: number;
  pending: number;
  cancelled: number;
  failed: number;
  totalAmount: number;
  averageAmount: number;
}
