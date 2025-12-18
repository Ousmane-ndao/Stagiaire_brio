import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RewardsService } from '../../core/services/rewards.service';
import { Reward } from '../../core/models';

@Component({
  selector: 'app-rewards',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './rewards.component.html'
})
export class RewardsComponent implements OnInit {
  rewards = signal<Reward[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedCategory = signal('all');
  selectedStatus = signal('all');
  currentPage = signal(1);
  pageSize = signal(10);

  // États pour les modales CRUD
  showCreateModal = signal(false);
  showEditModal = signal(false);
  showDeleteModal = signal(false);
  showViewModal = signal(false);
  selectedReward = signal<Reward | null>(null);
  rewardForm: FormGroup;
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private rewardsService: RewardsService
  ) {
    this.rewardForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      points: [100, [Validators.required, Validators.min(1)]],
      valeur: [10, [Validators.required, Validators.min(0)]],
      categorie: ['cashback', Validators.required],
      statut: ['actif', Validators.required],
      dateExpiration: [''],
      conditions: [''],
      limiteUtilisations: [100, [Validators.min(1)]]
    });
  }

  // Mock data
  private mockRewards: Reward[] = [
    {
      id: 1,
      nom: 'Cashback 5%',
      description: 'Obtenez 5% de cashback sur tous vos achats',
      points: 100,
      pointsRequis: 100,
      valeur: 5,
      categorie: 'cashback',
      type: 'cashback',
      statut: 'actif',
      dateCreation: '2024-01-15',
      dateExpiration: '2024-12-31',
      conditions: 'Minimum 32 750 FCFA d\'achat',
      utilisations: 245,
      limiteUtilisations: 1000
    },
    {
      id: 2,
      nom: 'Réduction 20%',
      description: 'Réduction de 20% sur votre prochain achat',
      points: 200,
      pointsRequis: 200,
      valeur: 20,
      categorie: 'reduction',
      type: 'reduction',
      statut: 'actif',
      dateCreation: '2024-01-16',
      dateExpiration: '2024-06-30',
      conditions: 'Valable sur tous les produits',
      utilisations: 89,
      limiteUtilisations: 500
    },
    {
      id: 3,
      nom: 'Cadeau surprise',
      description: 'Recevez un cadeau surprise de notre partenaire',
      points: 500,
      pointsRequis: 500,
      valeur: 25,
      categorie: 'cadeau',
      type: 'cadeau',
      statut: 'epuise',
      dateCreation: '2024-01-17',
      dateExpiration: '2024-03-31',
      conditions: 'Un cadeau par utilisateur',
      utilisations: 50,
      limiteUtilisations: 50
    },
    {
      id: 4,
      nom: 'Expérience VIP',
      description: 'Accès VIP à un événement exclusif',
      points: 1000,
      pointsRequis: 1000,
      valeur: 100,
      categorie: 'experience',
      type: 'autre',
      statut: 'actif',
      dateCreation: '2024-01-18',
      dateExpiration: '2024-05-15',
      conditions: 'Réservation obligatoire',
      utilisations: 12,
      limiteUtilisations: 30
    },
    {
      id: 5,
      nom: 'Cashback 10%',
      description: 'Cashback exceptionnel de 10%',
      points: 300,
      pointsRequis: 300,
      valeur: 10,
      categorie: 'cashback',
      type: 'cashback',
      statut: 'expire',
      dateCreation: '2024-01-19',
      dateExpiration: '2024-02-29',
      conditions: 'Valable une seule fois',
      utilisations: 156,
      limiteUtilisations: 200
    }
  ];

  filteredRewards = computed(() => {
    let filtered = this.rewards();
    
    // Filtrage par terme de recherche
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(reward => 
        reward.nom.toLowerCase().includes(term) ||
        reward.description.toLowerCase().includes(term) ||
        reward.categorie.toLowerCase().includes(term)
      );
    }
    
    // Filtrage par catégorie
    if (this.selectedCategory() !== 'all') {
      filtered = filtered.filter(reward => reward.categorie === this.selectedCategory());
    }
    
    // Filtrage par statut
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(reward => reward.statut === this.selectedStatus());
    }
    
    return filtered;
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredRewards().length / this.pageSize());
  });

  ngOnInit(): void {
    this.loadRewards();
  }

  private loadRewards(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    const params: any = {
      page: this.currentPage(),
      pageSize: this.pageSize()
    };
    
    if (this.selectedCategory() !== 'all') {
      params.categorie = this.selectedCategory();
    }
    
    if (this.selectedStatus() !== 'all') {
      params.statut = this.selectedStatus();
    }

    this.rewardsService.getRewards(params).subscribe({
      next: (response) => {
        this.rewards.set(response.rewards || response as any || []);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des récompenses:', error);
        this.errorMessage.set(error?.message || 'Erreur lors du chargement des récompenses');
        this.isLoading.set(false);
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

  getActiveRewardsCount(): number {
    return this.rewards().filter(reward => reward.statut === 'actif').length;
  }

  getTotalPointsValue(): number {
    return this.rewards().reduce((sum, reward) => sum + reward.points, 0);
  }

  getTotalRewardsValue(): number {
    return this.rewards().reduce((sum, reward) => sum + reward.valeur, 0);
  }

  getExpiredRewardsCount(): number {
    const now = new Date();
    return this.rewards().filter(reward => 
      reward.dateExpiration && new Date(reward.dateExpiration) < now
    ).length;
  }

  onCategoryChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedCategory.set(target.value);
    this.currentPage.set(1);
    this.loadRewards();
  }

  onStatusChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedStatus.set(target.value);
    this.currentPage.set(1);
    this.loadRewards();
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
    this.currentPage.set(1);
    // Recharger avec le nouveau terme de recherche
    if (target.value) {
      this.rewardsService.searchRewards(target.value, {
        categorie: this.selectedCategory() !== 'all' ? this.selectedCategory() : undefined,
        statut: this.selectedStatus() !== 'all' ? this.selectedStatus() : undefined
      }).subscribe({
        next: (rewards) => {
          this.rewards.set(rewards);
        },
        error: (error) => {
          console.error('Erreur lors de la recherche:', error);
        }
      });
    } else {
      this.loadRewards();
    }
  }

  getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      'cashback': 'bg-green-100 text-green-800',
      'reduction': 'bg-blue-100 text-blue-800',
      'cadeau': 'bg-purple-100 text-purple-800',
      'experience': 'bg-orange-100 text-orange-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'actif': 'bg-green-100 text-green-800',
      'inactif': 'bg-gray-100 text-gray-800',
      'epuise': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR');
  }

  isExpired(dateExpiration?: string): boolean {
    if (!dateExpiration) return false;
    return new Date(dateExpiration) < new Date();
  }

  viewReward(reward: Reward): void {
    this.selectedReward.set(reward);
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
    this.rewardForm.reset();
    this.rewardForm.patchValue({
      categorie: 'cashback',
      statut: 'actif',
      points: 100,
      valeur: 10,
      limiteUtilisations: 100
    });
    this.showCreateModal.set(true);
  }

  openEditModal(reward: Reward): void {
    this.selectedReward.set(reward);
    this.rewardForm.patchValue({
      nom: reward.nom,
      description: reward.description,
      points: reward.points,
      valeur: reward.valeur,
      categorie: reward.categorie,
      statut: reward.statut,
      dateExpiration: reward.dateExpiration,
      conditions: reward.conditions,
      limiteUtilisations: reward.limiteUtilisations
    });
    this.showEditModal.set(true);
  }

  openDeleteModal(reward: Reward): void {
    this.selectedReward.set(reward);
    this.showDeleteModal.set(true);
  }

  closeModals(): void {
    this.showCreateModal.set(false);
    this.showEditModal.set(false);
    this.showDeleteModal.set(false);
    this.showViewModal.set(false);
    this.selectedReward.set(null);
    this.rewardForm.reset();
  }

  createReward(): void {
    if (this.rewardForm.valid) {
      const formValue = this.rewardForm.value;
      this.isLoading.set(true);
      this.errorMessage.set('');

      this.rewardsService.createReward({
        nom: formValue.nom,
        description: formValue.description,
        points: formValue.points,
        valeur: formValue.valeur,
        categorie: formValue.categorie,
        statut: formValue.statut || 'actif',
        dateExpiration: formValue.dateExpiration || undefined,
        conditions: formValue.conditions || undefined,
        limiteUtilisations: formValue.limiteUtilisations || undefined
      }).subscribe({
        next: (newReward) => {
          this.rewards.update(rewards => [...rewards, newReward]);
          this.closeModals();
          this.loadRewards();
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

  updateReward(): void {
    if (this.rewardForm.valid && this.selectedReward()) {
      const formValue = this.rewardForm.value;
      const rewardToUpdate = this.selectedReward()!;
      this.isLoading.set(true);
      this.errorMessage.set('');

      this.rewardsService.updateReward(rewardToUpdate.id, {
        nom: formValue.nom,
        description: formValue.description,
        points: formValue.points,
        valeur: formValue.valeur,
        categorie: formValue.categorie,
        statut: formValue.statut,
        dateExpiration: formValue.dateExpiration || undefined,
        conditions: formValue.conditions || undefined,
        limiteUtilisations: formValue.limiteUtilisations || undefined
      }).subscribe({
        next: (updatedReward) => {
          this.rewards.update(rewards => 
            rewards.map(reward => reward.id === updatedReward.id ? updatedReward : reward)
          );
          this.closeModals();
          this.loadRewards();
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

  deleteRewardFromModal(): void {
    if (this.selectedReward()) {
      const rewardToDelete = this.selectedReward()!;
      this.isLoading.set(true);
      this.errorMessage.set('');

      this.rewardsService.deleteReward(rewardToDelete.id).subscribe({
        next: () => {
          this.rewards.update(rewards => 
            rewards.filter(reward => reward.id !== rewardToDelete.id)
          );
          this.closeModals();
          this.loadRewards();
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
    const field = this.rewardForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.rewardForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['minlength']) return `${fieldName} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['min']) return `La valeur doit être d'au moins ${field.errors['min'].min}`;
    }
    return '';
  }

  exportData(): void {
    const data = {
      rewards: this.rewards(),
      exportDate: new Date().toISOString(),
      totalRewards: this.rewards().length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rewards_export_${new Date().getTime()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}