import { Injectable, signal } from '@angular/core';

/**
 * Service pour gérer l'état temporaire lors du flux d'authentification
 * (notamment pour transmettre l'email entre forgot-password -> code-otp -> reset-password)
 */
@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private resetPasswordEmail = signal<string | null>(null);
  private resetPasswordOtp = signal<string | null>(null);
  private resetPasswordToken = signal<string | null>(null);

  setResetPasswordEmail(email: string): void {
    this.resetPasswordEmail.set(email);
  }

  getResetPasswordEmail(): string | null {
    return this.resetPasswordEmail();
  }

  setResetPasswordOtp(otp: string): void {
    this.resetPasswordOtp.set(otp);
  }

  getResetPasswordOtp(): string | null {
    return this.resetPasswordOtp();
  }

  setResetPasswordToken(token: string): void {
    this.resetPasswordToken.set(token);
  }

  getResetPasswordToken(): string | null {
    return this.resetPasswordToken();
  }

  clearResetPasswordState(): void {
    this.resetPasswordEmail.set(null);
    this.resetPasswordOtp.set(null);
    this.resetPasswordToken.set(null);
  }
}

