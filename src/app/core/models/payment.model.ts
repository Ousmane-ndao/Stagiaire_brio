export interface Payment {
  id: number;
  userId: number;
  type: 'mobile_money' | 'bank_card' | 'wallet' | 'cash';
  provider: 'orange_money' | 'free_money' | 'mtn_money' | 'visa' | 'mastercard' | 'local_bank';
  details: string;
  isDefault: boolean;
  isActive: boolean;
  addedAt: string;
  lastUsed?: string;
  metadata?: {
    accountNumber?: string;
    bankName?: string;
    cardLast4?: string;
    expiryDate?: string;
  };
}

export interface PaymentMethodDetails {
  type: 'mobile_money' | 'bank_card' | 'wallet';
  provider: string;
  details: string;
  isDefault?: boolean;
}

export interface PaymentTransaction {
  id: number;
  paymentId: number;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  reference: string;
  processedAt: string;
  fees?: number;
}
