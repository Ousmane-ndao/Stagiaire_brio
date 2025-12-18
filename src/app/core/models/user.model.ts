export interface User {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
  phone?: string;
  password?: string;
  role: 'admin' | 'opérateur' | 'superviseur' | 'client';
  statut?: 'actif' | 'inactif' | 'en_attente';
  dateCreation: string;
  derniereConnexion?: string;
  isActive: boolean;
  paymentMethods?: PaymentMethod[];
  address?: Address;
}

export interface PaymentMethod {
  type: 'mobile_money' | 'bank_card' | 'wallet';
  details: string;
  isDefault?: boolean;
}

export interface Address {
  street: string;
  city: string;
  country: string;
  postalCode?: string;
}

export interface AuthUser {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: 'admin' | 'opérateur' | 'superviseur';
  dateCreation: string;
  isActive: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
  refreshToken: string;
}

export interface RegisterRequest {
  prenom: string;
  nom: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

export interface OtpVerificationRequest {
  email: string;
  otp: string;
}
