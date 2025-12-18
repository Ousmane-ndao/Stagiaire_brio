export interface Settings {
  id: number;
  language: 'fr' | 'en' | 'ar';
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  security: {
    twoFactorEnabled: boolean;
    sessionTimeout: number;
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireLowercase: boolean;
      requireNumbers: boolean;
      requireSymbols: boolean;
    };
  };
  content: {
    privacyPolicy: string;
    termsOfUse: string;
    support: {
      email: string;
      phone: string;
      address: string;
    };
    helpCenter: HelpCenterItem[];
    aboutUs: string;
    contactInfo: ContactInfo;
  };
  business: {
    companyName: string;
    currency: string;
    timezone: string;
    dateFormat: string;
    workingHours: WorkingHours;
  };
  features: {
    enableRewards: boolean;
    enablePartners: boolean;
    enablePayments: boolean;
    enableNotifications: boolean;
  };
  updatedAt: string;
  updatedBy: number;
}

export interface HelpCenterItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  isActive: boolean;
  order: number;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  website: string;
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
}

export interface WorkingHours {
  monday: { open: string; close: string; isOpen: boolean };
  tuesday: { open: string; close: string; isOpen: boolean };
  wednesday: { open: string; close: string; isOpen: boolean };
  thursday: { open: string; close: string; isOpen: boolean };
  friday: { open: string; close: string; isOpen: boolean };
  saturday: { open: string; close: string; isOpen: boolean };
  sunday: { open: string; close: string; isOpen: boolean };
}

export interface ThemeSettings {
  mode: 'light' | 'dark';
  primaryColor: string;
  accentColor: string;
  borderRadius: number;
  fontFamily: string;
  fontSize: 'small' | 'medium' | 'large';
}
