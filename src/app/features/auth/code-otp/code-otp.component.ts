import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStateService } from '../../../core/services/auth-state.service';
import { OtpVerificationRequest } from '../../../core/models';

@Component({
  selector: 'app-code-otp',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './code-otp.component.html'
})
export class CodeOtpComponent implements OnInit {
  otp = signal('');
  isLoading = signal(false);
  errorMessage = signal('');
  email = signal('');

  constructor(
    private authService: AuthService,
    private authStateService: AuthStateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Récupérer l'email depuis le service d'état
    const savedEmail = this.authStateService.getResetPasswordEmail();
    if (!savedEmail) {
      // Si pas d'email, rediriger vers forgot-password
      this.router.navigate(['/forgot-password']);
    } else {
      this.email.set(savedEmail);
    }
  }

  onSubmit() {
    if (!this.otp() || this.otp().length !== 6) {
      this.errorMessage.set('Veuillez entrer un code OTP valide (6 chiffres)');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const request: OtpVerificationRequest = {
      email: this.email(),
      otp: this.otp()
    };

    this.authService.verifyOtp(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        // Sauvegarder le token et l'OTP pour l'étape suivante
        this.authStateService.setResetPasswordOtp(this.otp());
        if (response.token) {
          this.authStateService.setResetPasswordToken(response.token);
        }
        this.router.navigate(['/reset-password']);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.message || 'Code OTP invalide');
        console.error('Erreur OTP:', error);
      }
    });
  }
}