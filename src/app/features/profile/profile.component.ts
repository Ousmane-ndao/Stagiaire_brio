import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

interface UserProfile {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: 'admin' | 'opérateur' | 'superviseur';
  statut: 'actif' | 'inactif' | 'en_attente';
  dateCreation: string;
  derniereConnexion: string;
  avatar?: string;
  adresse?: string;
  ville?: string;
  pays?: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  profile = signal<UserProfile | null>(null);
  isLoading = signal(true);
  isEditing = signal(false);
  editForm = {
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: ''
  };

  // Mock data - En réalité, cela viendrait d'un service
  private mockProfile: UserProfile = {
    id: 1,
    nom: 'Admin',
    prenom: 'Principal',
    email: 'admin@brio.com',
    telephone: '+221 77 123 45 67',
    role: 'admin',
    statut: 'actif',
    dateCreation: '2024-01-15T10:30:00Z',
    derniereConnexion: '2024-01-22T14:30:00Z',
    adresse: '123 Avenue Léopold Sédar Senghor',
    ville: 'Dakar',
    pays: 'Sénégal'
  };

  ngOnInit(): void {
    this.loadProfile();
  }

  private loadProfile(): void {
    this.isLoading.set(true);
    
    // Simulation d'un appel API
    setTimeout(() => {
      this.profile.set(this.mockProfile);
      this.editForm = {
        nom: this.mockProfile.nom,
        prenom: this.mockProfile.prenom,
        email: this.mockProfile.email,
        telephone: this.mockProfile.telephone,
        adresse: this.mockProfile.adresse || '',
        ville: this.mockProfile.ville || '',
        pays: this.mockProfile.pays || ''
      };
      this.isLoading.set(false);
    }, 1000);
  }

  startEdit(): void {
    this.isEditing.set(true);
  }

  cancelEdit(): void {
    if (this.profile()) {
      this.editForm = {
        nom: this.profile()!.nom,
        prenom: this.profile()!.prenom,
        email: this.profile()!.email,
        telephone: this.profile()!.telephone,
        adresse: this.profile()!.adresse || '',
        ville: this.profile()!.ville || '',
        pays: this.profile()!.pays || ''
      };
    }
    this.isEditing.set(false);
  }

  saveProfile(): void {
    if (this.profile()) {
      const updatedProfile = {
        ...this.profile()!,
        ...this.editForm
      };
      
      this.profile.set(updatedProfile);
      this.isEditing.set(false);
      
      // Ici, vous feriez un appel API pour sauvegarder
      console.log('Profil sauvegardé:', updatedProfile);
    }
  }

  changePassword(): void {
    // Logique pour changer le mot de passe
    console.log('Changement de mot de passe');
  }

  getRoleColor(role: string): string {
    const colors: Record<string, string> = {
      'admin': 'bg-primary text-primary-foreground',
      'opérateur': 'bg-accent text-primary-foreground',
      'superviseur': 'bg-primary-glow text-primary-foreground'
    };
    return colors[role] || 'bg-secondary text-muted';
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'actif': 'bg-primary text-primary-foreground',
      'inactif': 'bg-destructive text-primary-foreground',
      'en_attente': 'bg-accent text-primary-foreground'
    };
    return colors[status] || 'bg-secondary text-muted';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getInitials(nom: string, prenom: string): string {
    return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
  }
}
