import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { RegisterRequest } from '../../../core/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  prenom = signal('');
  nom = signal('');
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    if (!this.prenom() || !this.nom() || !this.email() || !this.password() || !this.confirmPassword()) {
      this.errorMessage.set('Veuillez remplir tous les champs');
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Les mots de passe ne correspondent pas');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const userData: RegisterRequest = {
      prenom: this.prenom(),
      nom: this.nom(),
      email: this.email(),
      password: this.password(),
      confirmPassword: this.confirmPassword()
    };

    this.authService.register(userData).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        console.log('Inscription réussie:', response);
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.message || 'Erreur d\'inscription');
        console.error('Erreur d\'inscription:', error);
      }
    });
  }

  onLogin() {
    this.router.navigate(['/login']);
  }
}