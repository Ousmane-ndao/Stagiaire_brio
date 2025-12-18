import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';

interface Transaction {
  id: number;
  userId: number;
  userName: string;
  partnerId: number;
  partnerName: string;
  amount: number;
  type: 'paiement' | 'retrait' | 'transfert' | 'recompense';
  status: 'en_attente' | 'approuve' | 'rejete' | 'annule';
  method: 'mobile_money' | 'carte_bancaire' | 'virement' | 'especes';
  date: string;
  description?: string;
  reference: string;
  commission?: number;
}

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './transactions.component.html'
})
export class TransactionsComponent implements OnInit {
  transactions = signal<Transaction[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedType = signal('all');
  selectedStatus = signal('all');
  selectedMethod = signal('all');
  currentPage = signal(1);
  pageSize = signal(10);

  // États pour les modales CRUD
  showCreateModal = signal(false);
  showEditModal = signal(false);
  showDeleteModal = signal(false);
  showViewModal = signal(false);
  selectedTransaction = signal<Transaction | null>(null);
  transactionForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.transactionForm = this.fb.group({
      userId: [1, [Validators.required, Validators.min(1)]],
      userName: ['', [Validators.required, Validators.minLength(2)]],
      partnerId: [0, [Validators.min(0)]],
      partnerName: [''],
      amount: [0, [Validators.required, Validators.min(0.01)]],
      type: ['paiement', Validators.required],
      status: ['en_attente', Validators.required],
      method: ['mobile_money', Validators.required],
      description: [''],
      reference: ['', [Validators.required, Validators.minLength(3)]],
      commission: [0, [Validators.min(0)]]
    });
  }

  // Mock data
  private mockTransactions: Transaction[] = [
    {
      id: 1,
      userId: 1,
      userName: 'Jean Dupont',
      partnerId: 1,
      partnerName: 'Restaurant Le Bistrot',
      amount: 15.50,
      type: 'paiement',
      status: 'approuve',
      method: 'mobile_money',
      date: '2024-01-22T14:30:00Z',
      description: 'Repas au restaurant',
      reference: 'TXN-001-2024',
      commission: 1.86
    },
    {
      id: 2,
      userId: 2,
      userName: 'Marie Martin',
      partnerId: 2,
      partnerName: 'Boutique Mode & Style',
      amount: 25.99,
      type: 'paiement',
      status: 'en_attente',
      method: 'carte_bancaire',
      date: '2024-01-22T13:15:00Z',
      description: 'Achat vêtements',
      reference: 'TXN-002-2024',
      commission: 2.08
    },
    {
      id: 3,
      userId: 3,
      userName: 'Pierre Bernard',
      amount: 45.00,
      type: 'retrait',
      status: 'approuve',
      method: 'mobile_money',
      date: '2024-01-22T12:00:00Z',
      description: 'Retrait d\'espèces',
      reference: 'TXN-003-2024',
      partnerId: 0,
      partnerName: ''
    },
    {
      id: 4,
      userId: 4,
      userName: 'Sophie Durand',
      amount: 8.50,
      type: 'transfert',
      status: 'approuve',
      method: 'mobile_money',
      date: '2024-01-22T11:45:00Z',
      description: 'Transfert entre amis',
      reference: 'TXN-004-2024',
      partnerId: 0,
      partnerName: ''
    },
    {
      id: 5,
      userId: 6,
      userName: 'Emma Petit',
      amount: 12.00,
      type: 'recompense',
      status: 'approuve',
      method: 'mobile_money',
      date: '2024-01-22T10:30:00Z',
      description: 'Points convertis en argent',
      reference: 'TXN-005-2024',
      partnerId: 0,
      partnerName: ''
    },
    {
      id: 6,
      userId: 7,
      userName: 'Thomas Robert',
      partnerId: 3,
      partnerName: 'Service de Livraison Express',
      amount: 3.50,
      type: 'paiement',
      status: 'rejete',
      method: 'carte_bancaire',
      date: '2024-01-22T09:20:00Z',
      description: 'Frais de livraison',
      reference: 'TXN-006-2024',
      commission: 0.42
    }
  ];

  filteredTransactions = computed(() => {
    let filtered = this.transactions();
    
    // Filtrage par terme de recherche
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(transaction => 
        transaction.userName.toLowerCase().includes(term) ||
        transaction.partnerName?.toLowerCase().includes(term) ||
        transaction.reference.toLowerCase().includes(term) ||
        transaction.description?.toLowerCase().includes(term)
      );
    }
    
    // Filtrage par type
    if (this.selectedType() !== 'all') {
      filtered = filtered.filter(transaction => transaction.type === this.selectedType());
    }
    
    // Filtrage par statut
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(transaction => transaction.status === this.selectedStatus());
    }
    
    // Filtrage par méthode
    if (this.selectedMethod() !== 'all') {
      filtered = filtered.filter(transaction => transaction.method === this.selectedMethod());
    }
    
    return filtered;
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredTransactions().length / this.pageSize());
  });

  ngOnInit(): void {
    this.loadTransactions();
  }

  private loadTransactions(): void {
    this.isLoading.set(true);
    
    // Simulation d'un appel API
    setTimeout(() => {
      this.transactions.set(this.mockTransactions);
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

  getTotalAmount(): number {
    return this.transactions().reduce((sum, transaction) => sum + transaction.amount, 0);
  }

  getTotalCommission(): number {
    return this.transactions()
      .filter(t => t.commission)
      .reduce((sum, transaction) => sum + (transaction.commission || 0), 0);
  }

  getPendingTransactionsCount(): number {
    return this.transactions().filter(transaction => transaction.status === 'en_attente').length;
  }

  getApprovedTransactionsCount(): number {
    return this.transactions().filter(transaction => transaction.status === 'approuve').length;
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

  onMethodChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedMethod.set(target.value);
    this.currentPage.set(1);
  }

  getTypeColor(type: string): string {
    const colors: Record<string, string> = {
      'paiement': 'bg-green-100 text-green-800',
      'retrait': 'bg-blue-100 text-blue-800',
      'transfert': 'bg-purple-100 text-purple-800',
      'recompense': 'bg-yellow-100 text-yellow-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'en_attente': 'bg-yellow-100 text-yellow-800',
      'approuve': 'bg-green-100 text-green-800',
      'rejete': 'bg-red-100 text-red-800',
      'annule': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }

  getMethodColor(method: string): string {
    const colors: Record<string, string> = {
      'mobile_money': 'bg-orange-100 text-orange-800',
      'carte_bancaire': 'bg-blue-100 text-blue-800',
      'virement': 'bg-green-100 text-green-800',
      'especes': 'bg-gray-100 text-gray-800'
    };
    return colors[method] || 'bg-gray-100 text-gray-800';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount * 650);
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

  approveTransaction(transaction: Transaction): void {
    this.transactions.update(transactions => 
      transactions.map(t => 
        t.id === transaction.id 
          ? { ...t, status: 'approuve' as const }
          : t
      )
    );
  }

  rejectTransaction(transaction: Transaction): void {
    this.transactions.update(transactions => 
      transactions.map(t => 
        t.id === transaction.id 
          ? { ...t, status: 'rejete' as const }
          : t
      )
    );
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
    this.transactionForm.reset();
    this.transactionForm.patchValue({
      userId: 1,
      userName: '',
      partnerId: 0,
      partnerName: '',
      amount: 0,
      type: 'paiement',
      status: 'en_attente',
      method: 'mobile_money',
      description: '',
      reference: '',
      commission: 0
    });
    this.showCreateModal.set(true);
  }

  openEditModal(transaction: Transaction): void {
    this.selectedTransaction.set(transaction);
    this.transactionForm.patchValue({
      userId: transaction.userId,
      userName: transaction.userName,
      partnerId: transaction.partnerId,
      partnerName: transaction.partnerName,
      amount: transaction.amount,
      type: transaction.type,
      status: transaction.status,
      method: transaction.method,
      description: transaction.description,
      reference: transaction.reference,
      commission: transaction.commission
    });
    this.showEditModal.set(true);
  }

  openDeleteModal(transaction: Transaction): void {
    this.selectedTransaction.set(transaction);
    this.showDeleteModal.set(true);
  }

  viewTransaction(transaction: Transaction): void {
    this.selectedTransaction.set(transaction);
    this.showViewModal.set(true);
  }

  closeModals(): void {
    this.showCreateModal.set(false);
    this.showEditModal.set(false);
    this.showDeleteModal.set(false);
    this.showViewModal.set(false);
    this.selectedTransaction.set(null);
    this.transactionForm.reset();
  }

  createTransaction(): void {
    if (this.transactionForm.valid) {
      const formValue = this.transactionForm.value;
      const newTransaction: Transaction = {
        id: Math.max(...this.transactions().map(t => t.id)) + 1,
        userId: formValue.userId,
        userName: formValue.userName,
        partnerId: formValue.partnerId,
        partnerName: formValue.partnerName,
        amount: formValue.amount,
        type: formValue.type,
        status: formValue.status,
        method: formValue.method,
        date: new Date().toISOString(),
        description: formValue.description,
        reference: formValue.reference,
        commission: formValue.commission
      };

      this.transactions.update(transactions => [...transactions, newTransaction]);
      this.closeModals();
    }
  }

  updateTransaction(): void {
    if (this.transactionForm.valid && this.selectedTransaction()) {
      const formValue = this.transactionForm.value;
      const transactionToUpdate = this.selectedTransaction()!;

      this.transactions.update(transactions => 
        transactions.map(transaction => 
          transaction.id === transactionToUpdate.id 
            ? {
                ...transaction,
                userId: formValue.userId,
                userName: formValue.userName,
                partnerId: formValue.partnerId,
                partnerName: formValue.partnerName,
                amount: formValue.amount,
                type: formValue.type,
                status: formValue.status,
                method: formValue.method,
                description: formValue.description,
                reference: formValue.reference,
                commission: formValue.commission
              }
            : transaction
        )
      );
      this.closeModals();
    }
  }

  deleteTransactionFromModal(): void {
    if (this.selectedTransaction()) {
      this.transactions.update(transactions => 
        transactions.filter(transaction => transaction.id !== this.selectedTransaction()!.id)
      );
      this.closeModals();
    }
  }

  // Validation des champs
  isFieldInvalid(fieldName: string): boolean {
    const field = this.transactionForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.transactionForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['minlength']) return `${fieldName} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['min']) return `La valeur doit être d'au moins ${field.errors['min'].min}`;
    }
    return '';
  }

  exportData(): void {
    const data = {
      transactions: this.transactions(),
      exportDate: new Date().toISOString(),
      totalTransactions: this.transactions().length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_export_${new Date().getTime()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}