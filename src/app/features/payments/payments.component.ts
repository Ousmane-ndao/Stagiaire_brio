import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

interface Payment {
  id: number;
  userId: number;
  userName: string;
  amount: number;
  method: 'mobile_money' | 'carte_bancaire' | 'virement' | 'especes';
  status: 'en_attente' | 'approuve' | 'rejete' | 'annule';
  date: string;
  reference: string;
  description?: string;
}

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './payments.component.html'
})
export class PaymentsComponent implements OnInit {
  payments = signal<Payment[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedStatus = signal('all');
  selectedMethod = signal('all');
  
  // Signaux pour les modales
  showCreateModal = signal(false);
  showEditModal = signal(false);
  showDeleteModal = signal(false);
  showViewModal = signal(false);
  selectedPayment = signal<Payment | null>(null);
  
  // Formulaire réactif
  paymentForm!: FormGroup;

  private mockPayments: Payment[] = [
    {
      id: 1,
      userId: 1,
      userName: 'Jean Dupont',
      amount: 150.00,
      method: 'mobile_money',
      status: 'approuve',
      date: '2024-01-22T14:30:00Z',
      reference: 'PAY-001-2024',
      description: 'Recharge de compte'
    },
    {
      id: 2,
      userId: 2,
      userName: 'Marie Martin',
      amount: 75.50,
      method: 'carte_bancaire',
      status: 'en_attente',
      date: '2024-01-22T13:15:00Z',
      reference: 'PAY-002-2024',
      description: 'Paiement facture'
    }
  ];

  ngOnInit(): void {
    this.loadPayments();
  }

  constructor(private fb: FormBuilder) {
    this.paymentForm = this.fb.group({
      userId: [1, [Validators.required, Validators.min(1)]],
      userName: ['', [Validators.required, Validators.minLength(2)]],
      amount: [0, [Validators.required, Validators.min(0.01)]],
      method: ['mobile_money', Validators.required],
      status: ['en_attente', Validators.required],
      reference: ['', [Validators.required, Validators.minLength(3)]],
      description: ['']
    });
  }

  private loadPayments(): void {
    this.isLoading.set(true);
    setTimeout(() => {
      this.payments.set(this.mockPayments);
      this.isLoading.set(false);
    }, 1000);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount);
  }

  getTotalPaymentsAmount(): number {
    return this.payments().reduce((sum, p) => sum + p.amount, 0);
  }

  getPendingPaymentsCount(): number {
    return this.payments().filter(p => p.status === 'en_attente').length;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR');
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

  getSuccessfulPaymentsCount(): number {
    return this.payments().filter(p => p.status === 'approuve').length;
  }

  filteredPayments = computed(() => {
    let filtered = this.payments();
    
    // Filtrage par terme de recherche
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(payment => 
        payment.userName.toLowerCase().includes(term) ||
        payment.reference.toLowerCase().includes(term) ||
        payment.description?.toLowerCase().includes(term) ||
        payment.amount.toString().includes(term)
      );
    }
    
    // Filtrage par statut
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(payment => payment.status === this.selectedStatus());
    }
    
    // Filtrage par méthode
    if (this.selectedMethod() !== 'all') {
      filtered = filtered.filter(payment => payment.method === this.selectedMethod());
    }
    
    return filtered;
  });

  // Méthodes CRUD
  openCreateModal(): void {
    this.paymentForm.reset({
      userId: 1,
      userName: '',
      amount: 0,
      method: 'mobile_money',
      status: 'en_attente',
      reference: '',
      description: ''
    });
    this.showCreateModal.set(true);
  }

  openEditModal(payment: Payment): void {
    this.selectedPayment.set(payment);
    this.paymentForm.patchValue({
      userId: payment.userId,
      userName: payment.userName,
      amount: payment.amount,
      method: payment.method,
      status: payment.status,
      reference: payment.reference,
      description: payment.description || ''
    });
    this.showEditModal.set(true);
  }

  openDeleteModal(payment: Payment): void {
    this.selectedPayment.set(payment);
    this.showDeleteModal.set(true);
  }

  viewPayment(payment: Payment): void {
    this.selectedPayment.set(payment);
    this.showViewModal.set(true);
  }

  closeModals(): void {
    this.showCreateModal.set(false);
    this.showEditModal.set(false);
    this.showDeleteModal.set(false);
    this.showViewModal.set(false);
    this.selectedPayment.set(null);
  }

  createPayment(): void {
    if (this.paymentForm.valid) {
      const newPayment: Payment = {
        id: Math.max(...this.payments().map(p => p.id)) + 1,
        userId: this.paymentForm.value.userId,
        userName: this.paymentForm.value.userName,
        amount: this.paymentForm.value.amount,
        method: this.paymentForm.value.method,
        status: this.paymentForm.value.status,
        reference: this.paymentForm.value.reference,
        description: this.paymentForm.value.description,
        date: new Date().toISOString()
      };
      
      this.payments.update(payments => [...payments, newPayment]);
      this.closeModals();
    }
  }

  updatePayment(): void {
    if (this.paymentForm.valid && this.selectedPayment()) {
      const updatedPayment: Payment = {
        ...this.selectedPayment()!,
        userId: this.paymentForm.value.userId,
        userName: this.paymentForm.value.userName,
        amount: this.paymentForm.value.amount,
        method: this.paymentForm.value.method,
        status: this.paymentForm.value.status,
        reference: this.paymentForm.value.reference,
        description: this.paymentForm.value.description
      };
      
      this.payments.update(payments => 
        payments.map(p => p.id === updatedPayment.id ? updatedPayment : p)
      );
      this.closeModals();
    }
  }

  deletePaymentFromModal(): void {
    if (this.selectedPayment()) {
      this.payments.update(payments => 
        payments.filter(p => p.id !== this.selectedPayment()!.id)
      );
      this.closeModals();
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.paymentForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.paymentForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return 'Ce champ est requis';
      if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['min']) return `Minimum ${field.errors['min'].min}`;
    }
    return '';
  }

  exportData(): void {
    const data = {
      payments: this.payments(),
      exportDate: new Date().toISOString(),
      totalPayments: this.payments().length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments_export_${new Date().getTime()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}