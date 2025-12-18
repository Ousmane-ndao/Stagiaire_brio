export interface Partner {
  id: number;
  name: string;
  description?: string;
  category: 'retail' | 'restaurant' | 'service' | 'entertainment' | 'other';
  contact: {
    email: string;
    phone?: string;
    address?: string;
  };
  logoUrl?: string;
  website?: string;
  isActive: boolean;
  commissionRate?: number;
  createdAt: string;
  updatedAt?: string;
  settings?: {
    allowPointsRedemption: boolean;
    allowCashback: boolean;
    minimumOrderAmount?: number;
  };
}

export interface PartnerCategory {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  isActive: boolean;
}
