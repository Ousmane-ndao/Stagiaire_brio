import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStateService } from '../../../core/services/auth-state.service';
import { ResetPasswordRequest } from '../../../core/models';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
  newPassword = signal('');
  confirmPassword = signal('');
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  email = signal('');

  constructor(
    private authService: AuthService,
    private authStateService: AuthStateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Vérifier que nous avons l'email et l'OTP
    const savedEmail = this.authStateService.getResetPasswordEmail();
    const savedOtp = this.authStateService.getResetPasswordOtp();
    
    if (!savedEmail || !savedOtp) {
      // Si pas d'email ou OTP, rediriger vers forgot-password
      this.router.navigate(['/forgot-password']);
    } else {
      this.email.set(savedEmail);
    }
  }

  onSubmit() {
    if (!this.newPassword() || !this.confirmPassword()) {
      this.errorMessage.set('Veuillez remplir tous les champs');
      return;
    }

    if (this.newPassword() !== this.confirmPassword()) {
      this.errorMessage.set('Les mots de passe ne correspondent pas');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: ResetPasswordRequest = {
      email: this.email(),
      otp: this.authStateService.getResetPasswordOtp() || '',
      newPassword: this.newPassword()
    };

    this.authService.resetPassword(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.successMessage.set(response.message);
        // Nettoyer l'état après succès
        this.authStateService.clearResetPasswordState();
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.message || 'Erreur lors de la réinitialisation');
        console.error('Erreur:', error);
      }
    });
  }
}