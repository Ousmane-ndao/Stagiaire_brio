import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStateService } from '../../../core/services/auth-state.service';
import { ForgotPasswordRequest } from '../../../core/models';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './forgot-password.component.html'
})
export class ForgotPasswordComponent {
  email = signal('');
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(
    private authService: AuthService,
    private authStateService: AuthStateService,
    private router: Router
  ) {}

  onSubmit() {
    if (!this.email()) {
      this.errorMessage.set('Veuillez entrer votre adresse email');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: ForgotPasswordRequest = {
      email: this.email()
    };

    this.authService.forgotPassword(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.successMessage.set(response.message);
        // Sauvegarder l'email pour les étapes suivantes
        this.authStateService.setResetPasswordEmail(this.email());
        // Rediriger vers la page de vérification OTP après 2 secondes
        setTimeout(() => {
          this.router.navigate(['/verify-otp']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.message || 'Erreur lors de l\'envoi de l\'email');
        console.error('Erreur:', error);
      }
    });
  }

  onLogin() {
    this.router.navigate(['/login']);
  }
}