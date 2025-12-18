export interface Log {
  id: number;
  userId?: number;
  level: 'error' | 'warning' | 'info' | 'debug';
  message: string;
  error?: string;
  details?: string;
  timestamp: string;
  source: 'frontend' | 'backend' | 'api' | 'database' | 'external';
  action?: string;
  metadata?: Record<string, any>;
  resolved?: boolean;
  resolvedAt?: string;
  resolvedBy?: number;
}

export interface LogFilter {
  level?: string;
  source?: string;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
  resolved?: boolean;
  search?: string;
}

export interface LogStats {
  total: number;
  errors: number;
  warnings: number;
  info: number;
  debug: number;
  unresolved: number;
}
