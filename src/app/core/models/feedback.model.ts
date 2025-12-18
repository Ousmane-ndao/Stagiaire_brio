export interface Feedback {
  id: number;
  userId: number;
  type: 'bug' | 'suggestion' | 'complaint' | 'praise' | 'question';
  subject: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  date: string;
  response?: string;
  respondedAt?: string;
  respondedBy?: number;
  attachments?: string[];
  metadata?: Record<string, any>;
}

export interface FeedbackResponse {
  id: number;
  feedbackId: number;
  message: string;
  respondedBy: number;
  respondedAt: string;
  isInternal?: boolean;
}

export interface FeedbackFilter {
  type?: string;
  priority?: string;
  status?: string;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface FeedbackStats {
  total: number;
  new: number;
  inProgress: number;
  resolved: number;
  closed: number;
  byType: Record<string, number>;
  byPriority: Record<string, number>;
}
