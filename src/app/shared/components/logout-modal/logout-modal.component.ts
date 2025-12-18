import { Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-logout-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4 text-white">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
              </svg>
            </div>
                <div>
                  <h3 class="text-2xl font-bold">Confirmer la déconnexion</h3>
                  <p class="text-base text-white/80">Êtes-vous sûr de vouloir vous déconnecter ?</p>
                </div>
          </div>
        </div>
        
        <!-- Content -->
        <div class="p-6">
          <div class="flex items-start gap-4 mb-6">
            <div class="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
              </svg>
            </div>
                <div>
                  <p class="text-foreground font-medium mb-2 text-lg">
                    Vous allez être déconnecté de votre session administrateur.
                  </p>
                  <p class="text-muted text-base">
                    <strong>Utilisateur :</strong> {{ authService.user()?.prenom }} {{ authService.user()?.nom }}
                  </p>
                  <p class="text-muted text-base">
                    <strong>Rôle :</strong> {{ authService.user()?.role }}
                  </p>
                </div>
          </div>
          
          <!-- Actions -->
          <div class="flex justify-end gap-3">
            <button
              (click)="onCancel()"
              class="px-6 py-3 text-muted hover:text-foreground hover:bg-secondary rounded-xl transition-all duration-200 font-medium text-base"
            >
              Annuler
            </button>
            <button
              (click)="onConfirm()"
              class="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-base"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class LogoutModalComponent {
  @Output() cancel = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();

  constructor(public authService: AuthService) {}

  onCancel(): void {
    this.cancel.emit();
  }

  onConfirm(): void {
    this.confirm.emit();
  }
}
