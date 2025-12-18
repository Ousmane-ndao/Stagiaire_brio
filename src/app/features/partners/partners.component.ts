import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';

interface Partner {
  id: number;
  nom: string;
  type: 'restaurant' | 'boutique' | 'service' | 'autre';
  email: string;
  telephone: string;
  adresse: string;
  ville: string;
  statut: 'actif' | 'inactif' | 'en_attente';
  dateCreation: string;
  derniereActivite?: string;
  commission: number;
  description?: string;
}

@Component({
  selector: 'app-partners',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './partners.component.html'
})
export class PartnersComponent implements OnInit {
  partners = signal<Partner[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedType = signal('all');
  selectedStatus = signal('all');
  currentPage = signal(1);
  pageSize = signal(10);

  // États pour les modales CRUD
  showCreateModal = signal(false);
  showEditModal = signal(false);
  showDeleteModal = signal(false);
  showViewModal = signal(false);
  selectedPartner = signal<Partner | null>(null);
  partnerForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.partnerForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      type: ['restaurant', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern(/^[+]?[0-9\s\-\(\)]+$/)]],
      adresse: ['', [Validators.required, Validators.minLength(5)]],
      ville: ['', [Validators.required, Validators.minLength(2)]],
      statut: ['actif', Validators.required],
      commission: [10, [Validators.required, Validators.min(0), Validators.max(100)]],
      description: ['']
    });
  }

  // Mock data
  private mockPartners: Partner[] = [
    {
      id: 1,
      nom: 'Restaurant Le Bistrot',
      type: 'restaurant',
      email: 'contact@lebistrot.fr',
      telephone: '+33 1 23 45 67 89',
      adresse: '15 Rue de la Paix',
      ville: 'Paris',
      statut: 'actif',
      dateCreation: '2024-01-15',
      derniereActivite: '2024-01-22T14:30:00Z',
      commission: 12,
      description: 'Restaurant gastronomique français'
    },
    {
      id: 2,
      nom: 'Boutique Mode & Style',
      type: 'boutique',
      email: 'info@modestyle.com',
      telephone: '+33 1 34 56 78 90',
      adresse: '42 Avenue des Champs-Élysées',
      ville: 'Paris',
      statut: 'actif',
      dateCreation: '2024-01-16',
      derniereActivite: '2024-01-21T10:15:00Z',
      commission: 8,
      description: 'Boutique de mode et accessoires'
    },
    {
      id: 3,
      nom: 'Service de Livraison Express',
      type: 'service',
      email: 'livraison@express.fr',
      telephone: '+33 1 45 67 89 01',
      adresse: '8 Rue du Commerce',
      ville: 'Lyon',
      statut: 'en_attente',
      dateCreation: '2024-01-17',
      commission: 15,
      description: 'Service de livraison rapide'
    },
    {
      id: 4,
      nom: 'Café des Arts',
      type: 'restaurant',
      email: 'cafe@arts.fr',
      telephone: '+33 1 56 78 90 12',
      adresse: '23 Place des Arts',
      ville: 'Marseille',
      statut: 'actif',
      dateCreation: '2024-01-18',
      derniereActivite: '2024-01-20T16:45:00Z',
      commission: 10,
      description: 'Café culturel et galerie d\'art'
    },
    {
      id: 5,
      nom: 'Tech Solutions',
      type: 'service',
      email: 'contact@techsolutions.fr',
      telephone: '+33 1 67 89 01 23',
      adresse: '56 Boulevard Innovation',
      ville: 'Toulouse',
      statut: 'inactif',
      dateCreation: '2024-01-19',
      commission: 20,
      description: 'Services informatiques et conseil'
    }
  ];

  filteredPartners = computed(() => {
    let filtered = this.partners();
    
    // Filtrage par terme de recherche
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(partner => 
        partner.nom.toLowerCase().includes(term) ||
        partner.email.toLowerCase().includes(term) ||
        partner.ville.toLowerCase().includes(term) ||
        partner.type.toLowerCase().includes(term)
      );
    }
    
    // Filtrage par type
    if (this.selectedType() !== 'all') {
      filtered = filtered.filter(partner => partner.type === this.selectedType());
    }
    
    // Filtrage par statut
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(partner => partner.statut === this.selectedStatus());
    }
    
    return filtered;
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredPartners().length / this.pageSize());
  });

  ngOnInit(): void {
    this.loadPartners();
  }

  private loadPartners(): void {
    this.isLoading.set(true);
    
    // Simulation d'un appel API
    setTimeout(() => {
      this.partners.set(this.mockPartners);
      this.isLoading.set(false);
    }, 1000);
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

  getActivePartnersCount(): number {
    return this.partners().filter(partner => partner.statut === 'actif').length;
  }

  getNewPartnersThisMonth(): number {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return this.partners().filter(partner => {
      const partnerDate = new Date(partner.dateCreation);
      return partnerDate.getMonth() === currentMonth && partnerDate.getFullYear() === currentYear;
    }).length;
  }

  getPendingPartnersCount(): number {
    return this.partners().filter(partner => partner.statut === 'en_attente').length;
  }

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
    this.currentPage.set(1);
  }

  onTypeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedType.set(target.value);
    this.currentPage.set(1);
  }

  onStatusChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedStatus.set(target.value);
    this.currentPage.set(1);
  }

  getTypeColor(type: string): string {
    const colors: Record<string, string> = {
      'restaurant': 'bg-orange-100 text-orange-800',
      'boutique': 'bg-pink-100 text-pink-800',
      'service': 'bg-blue-100 text-blue-800',
      'autre': 'bg-gray-100 text-gray-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'actif': 'bg-green-100 text-green-800',
      'inactif': 'bg-red-100 text-red-800',
      'en_attente': 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR');
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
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
    this.partnerForm.reset();
    this.partnerForm.patchValue({
      type: 'restaurant',
      statut: 'actif',
      commission: 10
    });
    this.showCreateModal.set(true);
  }

  openEditModal(partner: Partner): void {
    this.selectedPartner.set(partner);
    this.partnerForm.patchValue({
      nom: partner.nom,
      type: partner.type,
      email: partner.email,
      telephone: partner.telephone,
      adresse: partner.adresse,
      ville: partner.ville,
      statut: partner.statut,
      commission: partner.commission,
      description: partner.description
    });
    this.showEditModal.set(true);
  }

  openDeleteModal(partner: Partner): void {
    this.selectedPartner.set(partner);
    this.showDeleteModal.set(true);
  }

  closeModals(): void {
    this.showCreateModal.set(false);
    this.showEditModal.set(false);
    this.showDeleteModal.set(false);
    this.showViewModal.set(false);
    this.selectedPartner.set(null);
    this.partnerForm.reset();
  }

  createPartner(): void {
    if (this.partnerForm.valid) {
      const formValue = this.partnerForm.value;
      const newPartner: Partner = {
        id: Math.max(...this.partners().map(p => p.id)) + 1,
        nom: formValue.nom,
        type: formValue.type,
        email: formValue.email,
        telephone: formValue.telephone,
        adresse: formValue.adresse,
        ville: formValue.ville,
        statut: formValue.statut,
        dateCreation: new Date().toISOString().split('T')[0],
        derniereActivite: new Date().toISOString(),
        commission: formValue.commission,
        description: formValue.description
      };

      this.partners.update(partners => [...partners, newPartner]);
      this.closeModals();
    }
  }

  updatePartner(): void {
    if (this.partnerForm.valid && this.selectedPartner()) {
      const formValue = this.partnerForm.value;
      const partnerToUpdate = this.selectedPartner()!;

      this.partners.update(partners => 
        partners.map(partner => 
          partner.id === partnerToUpdate.id 
            ? {
                ...partner,
                nom: formValue.nom,
                type: formValue.type,
                email: formValue.email,
                telephone: formValue.telephone,
                adresse: formValue.adresse,
                ville: formValue.ville,
                statut: formValue.statut,
                commission: formValue.commission,
                description: formValue.description
              }
            : partner
        )
      );
      this.closeModals();
    }
  }

  deletePartnerFromModal(): void {
    if (this.selectedPartner()) {
      this.partners.update(partners => 
        partners.filter(partner => partner.id !== this.selectedPartner()!.id)
      );
      this.closeModals();
    }
  }

  // Validation des champs
  isFieldInvalid(fieldName: string): boolean {
    const field = this.partnerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.partnerForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['email']) return 'Email invalide';
      if (field.errors['minlength']) return `${fieldName} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['pattern']) return 'Format de téléphone invalide';
      if (field.errors['min']) return `La commission doit être d'au moins ${field.errors['min'].min}%`;
      if (field.errors['max']) return `La commission ne peut pas dépasser ${field.errors['max'].max}%`;
    }
    return '';
  }

  viewPartner(partner: Partner): void {
    console.log('Opening partner details modal for:', partner.nom);
    this.selectedPartner.set(partner);
    this.showViewModal.set(true);
  }

  exportData(): void {
    const data = {
      partners: this.partners(),
      exportDate: new Date().toISOString(),
      totalPartners: this.partners().length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `partners_export_${new Date().getTime()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}