import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { User } from '../../core/models';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './users.component.html'
})
export class UsersComponent implements OnInit {
  users = signal<User[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedRole = signal('all');
  selectedStatus = signal('all');
  currentPage = signal(1);
  pageSize = signal(10);

  // États pour les modales CRUD
  showCreateModal = signal(false);
  showEditModal = signal(false);
  showDeleteModal = signal(false);
  showViewModal = signal(false);
  selectedUser = signal<User | null>(null);
  userForm: FormGroup;

  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private userService: UserService
  ) {
    this.userForm = this.fb.group({
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      nom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern(/^[+]?[0-9\s\-\(\)]+$/)]],
      role: ['opérateur', Validators.required],
      statut: ['actif', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // Mock data (à supprimer après test)
  private mockUsers: User[] = [
    {
      id: 1,
      prenom: 'Jean',
      nom: 'Dupont',
      email: 'jean.dupont@example.com',
      telephone: '+33 6 12 34 56 78',
      role: 'admin',
      statut: 'actif',
      dateCreation: '2024-01-15',
      derniereConnexion: '2024-01-20T10:30:00Z',
      isActive: true
    },
    {
      id: 2,
      prenom: 'Marie',
      nom: 'Martin',
      email: 'marie.martin@example.com',
      telephone: '+33 6 23 45 67 89',
      role: 'opérateur',
      statut: 'actif',
      dateCreation: '2024-01-16',
      derniereConnexion: '2024-01-20T09:15:00Z',
      isActive: true
    },
    {
      id: 3,
      prenom: 'Pierre',
      nom: 'Bernard',
      email: 'pierre.bernard@example.com',
      telephone: '+33 6 34 56 78 90',
      role: 'superviseur',
      statut: 'inactif',
      dateCreation: '2024-01-17',
      derniereConnexion: '2024-01-18T14:20:00Z',
      isActive: false
    },
    {
      id: 4,
      prenom: 'Sophie',
      nom: 'Durand',
      email: 'sophie.durand@example.com',
      telephone: '+33 6 45 67 89 01',
      role: 'opérateur',
      statut: 'en_attente',
      dateCreation: '2024-01-19',
      derniereConnexion: '2024-01-19T16:45:00Z',
      isActive: false
    },
    {
      id: 5,
      prenom: 'Lucas',
      nom: 'Moreau',
      email: 'lucas.moreau@example.com',
      telephone: '+33 6 56 78 90 12',
      role: 'admin',
      statut: 'actif',
      dateCreation: '2024-01-20',
      derniereConnexion: '2024-01-20T11:20:00Z',
      isActive: true
    },
    {
      id: 6,
      prenom: 'Emma',
      nom: 'Petit',
      email: 'emma.petit@example.com',
      telephone: '+33 6 67 89 01 23',
      role: 'opérateur',
      statut: 'actif',
      dateCreation: '2024-01-21',
      derniereConnexion: '2024-01-21T08:30:00Z',
      isActive: true
    },
    {
      id: 7,
      prenom: 'Thomas',
      nom: 'Robert',
      email: 'thomas.robert@example.com',
      telephone: '+33 6 78 90 12 34',
      role: 'superviseur',
      statut: 'actif',
      dateCreation: '2024-01-22',
      derniereConnexion: '2024-01-22T13:15:00Z',
      isActive: true
    },
    {
      id: 8,
      prenom: 'Camille',
      nom: 'Richard',
      email: 'camille.richard@example.com',
      telephone: '+33 6 89 01 23 45',
      role: 'opérateur',
      statut: 'inactif',
      dateCreation: '2024-01-23',
      derniereConnexion: '2024-01-23T15:45:00Z',
      isActive: false
    }
  ];

  filteredUsers = computed(() => {
    let filtered = this.users();
    
    // Filtrage par terme de recherche
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(user => 
        user.nom.toLowerCase().includes(term) ||
        user.prenom.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        (user.telephone && user.telephone.includes(term))
      );
    }
    
    // Filtrage par rôle
    if (this.selectedRole() !== 'all') {
      filtered = filtered.filter(user => user.role === this.selectedRole());
    }
    
    // Filtrage par statut
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(user => user.statut === this.selectedStatus());
    }
    
    return filtered;
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredUsers().length / this.pageSize());
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    const params: any = {
      page: this.currentPage(),
      pageSize: this.pageSize()
    };
    
    if (this.selectedRole() !== 'all') {
      params.role = this.selectedRole();
    }
    
    if (this.selectedStatus() !== 'all') {
      params.statut = this.selectedStatus();
    }

    this.userService.getUsers(params).subscribe({
      next: (response) => {
        this.users.set(response.users || response as any || []);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des utilisateurs:', error);
        this.errorMessage.set(error?.message || 'Erreur lors du chargement des utilisateurs');
        this.isLoading.set(false);
        // En cas d'erreur, on peut utiliser les données mockées pour le développement
        // this.users.set(this.mockUsers);
      }
    });
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const total = this.totalPages();
    const current = this.currentPage();
    
    // Afficher maximum 5 pages
    let start = Math.max(1, current - 2);
    let end = Math.min(total, start + 4);
    
    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
  }

  getActiveUsersCount(): number {
    return this.users().filter(user => user.statut === 'actif').length;
  }

  getNewUsersThisMonth(): number {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return this.users().filter(user => {
      const userDate = new Date(user.dateCreation);
      return userDate.getMonth() === currentMonth && userDate.getFullYear() === currentYear;
    }).length;
  }

  getPendingUsersCount(): number {
    return this.users().filter(user => user.statut === 'en_attente').length;
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
    this.currentPage.set(1);
    // Recharger avec le nouveau terme de recherche
    if (target.value) {
      this.userService.searchUsers(target.value, {
        role: this.selectedRole() !== 'all' ? this.selectedRole() : undefined,
        statut: this.selectedStatus() !== 'all' ? this.selectedStatus() : undefined
      }).subscribe({
        next: (users) => {
          this.users.set(users);
        },
        error: (error) => {
          console.error('Erreur lors de la recherche:', error);
        }
      });
    } else {
      this.loadUsers();
    }
  }

  onRoleChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedRole.set(target.value);
    this.currentPage.set(1);
    this.loadUsers();
  }

  onStatusChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedStatus.set(target.value);
    this.currentPage.set(1);
    this.loadUsers();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  toggleUserStatus(user: User): void {
    this.userService.toggleUserStatus(user.id).subscribe({
      next: (updatedUser) => {
        this.users.update(users => 
          users.map(u => u.id === updatedUser.id ? updatedUser : u)
        );
      },
      error: (error) => {
        console.error('Erreur lors du changement de statut:', error);
        this.errorMessage.set(error?.message || 'Erreur lors du changement de statut');
      }
    });
  }

  deleteUser(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.prenom} ${user.nom} ?`)) {
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.users.update(users => users.filter(u => u.id !== user.id));
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.errorMessage.set(error?.message || 'Erreur lors de la suppression');
        }
      });
    }
  }

  getRoleColor(role: string): string {
    const colors: Record<string, string> = {
      'admin': 'bg-red-100 text-red-800',
      'opérateur': 'bg-blue-100 text-blue-800',
      'superviseur': 'bg-green-100 text-green-800',
      'client': 'bg-gray-100 text-gray-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'Jamais';
    return new Date(dateString).toLocaleDateString('fr-FR');
  }

  viewUser(user: User): void {
    this.selectedUser.set(user);
    this.showViewModal.set(true);
  }

  // Méthodes utilitaires pour le template
  get Math() {
    return Math;
  }

  get Array() {
    return Array;
  }

  // Méthodes CRUD
  openCreateModal(): void {
    this.userForm.reset();
    this.userForm.patchValue({
      role: 'opérateur',
      statut: 'actif'
    });
    this.showCreateModal.set(true);
  }

  openEditModal(user: User): void {
    this.selectedUser.set(user);
    this.userForm.patchValue({
      prenom: user.prenom,
      nom: user.nom,
      email: user.email,
      telephone: user.telephone,
      role: user.role,
      statut: user.statut,
      password: '' // Ne pas pré-remplir le mot de passe
    });
    this.showEditModal.set(true);
  }

  openDeleteModal(user: User): void {
    this.selectedUser.set(user);
    this.showDeleteModal.set(true);
  }

  closeModals(): void {
    this.showCreateModal.set(false);
    this.showEditModal.set(false);
    this.showDeleteModal.set(false);
    this.showViewModal.set(false);
    this.selectedUser.set(null);
    this.userForm.reset();
  }

  createUser(): void {
    if (this.userForm.valid) {
      const formValue = this.userForm.value;
      this.isLoading.set(true);
      this.errorMessage.set('');

      this.userService.createUser({
        prenom: formValue.prenom,
        nom: formValue.nom,
        email: formValue.email,
        telephone: formValue.telephone,
        role: formValue.role,
        statut: formValue.statut || 'actif',
        password: formValue.password
      }).subscribe({
        next: (newUser) => {
          this.users.update(users => [...users, newUser]);
          this.closeModals();
          this.loadUsers(); // Recharger la liste pour avoir les données à jour
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          this.errorMessage.set(error?.message || 'Erreur lors de la création');
          this.isLoading.set(false);
        }
      });
    }
  }

  updateUser(): void {
    if (this.userForm.valid && this.selectedUser()) {
      const formValue = this.userForm.value;
      const userToUpdate = this.selectedUser()!;
      this.isLoading.set(true);
      this.errorMessage.set('');

      const updateData: any = {
        prenom: formValue.prenom,
        nom: formValue.nom,
        email: formValue.email,
        telephone: formValue.telephone,
        role: formValue.role,
        statut: formValue.statut
      };

      // Ne mettre à jour le mot de passe que si fourni
      if (formValue.password) {
        updateData.password = formValue.password;
      }

      this.userService.updateUser(userToUpdate.id, updateData).subscribe({
        next: (updatedUser) => {
          this.users.update(users => 
            users.map(user => user.id === updatedUser.id ? updatedUser : user)
          );
          this.closeModals();
          this.loadUsers(); // Recharger pour avoir les données à jour
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour:', error);
          this.errorMessage.set(error?.message || 'Erreur lors de la mise à jour');
          this.isLoading.set(false);
        }
      });
    }
  }

  deleteUserFromModal(): void {
    if (this.selectedUser()) {
      const userToDelete = this.selectedUser()!;
      this.isLoading.set(true);
      this.errorMessage.set('');

      this.userService.deleteUser(userToDelete.id).subscribe({
        next: () => {
          this.users.update(users => 
            users.filter(user => user.id !== userToDelete.id)
          );
          this.closeModals();
          this.loadUsers(); // Recharger la liste
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.errorMessage.set(error?.message || 'Erreur lors de la suppression');
          this.isLoading.set(false);
        }
      });
    }
  }

  // Validation des champs
  isFieldInvalid(fieldName: string): boolean {
    const field = this.userForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.userForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['email']) return 'Email invalide';
      if (field.errors['minlength']) return `${fieldName} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['pattern']) return 'Format de téléphone invalide';
    }
    return '';
  }

  exportData(): void {
    const data = {
      users: this.users(),
      exportDate: new Date().toISOString(),
      totalUsers: this.users().length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_export_${new Date().getTime()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}