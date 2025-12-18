import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

interface Feedback {
  id: number;
  userId: number;
  userName: string;
  message: string;
  rating: number;
  status: 'nouveau' | 'en_cours' | 'resolu';
  date: string;
  category: 'bug' | 'amelioration' | 'question' | 'autre';
}

@Component({
  selector: 'app-feedbacks',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './feedbacks.component.html'
})
export class FeedbacksComponent implements OnInit {
  feedbacks = signal<Feedback[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedStatus = signal('all');
  selectedPriority = signal('all');

  // Signaux pour les modales
  showCreateModal = signal(false);
  showEditModal = signal(false);
  showDeleteModal = signal(false);
  showViewModal = signal(false);
  selectedFeedback = signal<Feedback | null>(null);

  // Formulaire réactif
  feedbackForm!: FormGroup;

  private mockFeedbacks: Feedback[] = [
    {
      id: 1,
      userId: 1,
      userName: 'Jean Dupont',
      message: 'L\'application fonctionne très bien, mais j\'aimerais voir plus de partenaires dans ma région.',
      rating: 4,
      status: 'nouveau',
      date: '2024-01-22T14:30:00Z',
      category: 'amelioration'
    },
    {
      id: 2,
      userId: 2,
      userName: 'Marie Martin',
      message: 'J\'ai un problème avec le paiement mobile money, la transaction reste en attente.',
      rating: 2,
      status: 'en_cours',
      date: '2024-01-22T13:15:00Z',
      category: 'bug'
    }
  ];

  ngOnInit(): void {
    this.loadFeedbacks();
  }

  constructor(private fb: FormBuilder) {
    this.feedbackForm = this.fb.group({
      userId: [1, [Validators.required, Validators.min(1)]],
      userName: ['', [Validators.required, Validators.minLength(2)]],
      message: ['', [Validators.required, Validators.minLength(10)]],
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
      status: ['nouveau', Validators.required],
      category: ['autre', Validators.required]
    });
  }

  private loadFeedbacks(): void {
    this.isLoading.set(true);
    setTimeout(() => {
      this.feedbacks.set(this.mockFeedbacks);
      this.isLoading.set(false);
    }, 1000);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR');
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'nouveau': 'bg-blue-100 text-blue-800',
      'en_cours': 'bg-yellow-100 text-yellow-800',
      'resolu': 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }

  getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      'bug': 'bg-red-100 text-red-800',
      'amelioration': 'bg-blue-100 text-blue-800',
      'question': 'bg-green-100 text-green-800',
      'autre': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  }

  getStars(rating: number): string[] {
    return Array.from({ length: 5 }, (_, i) => i < rating ? '★' : '☆');
  }

  getNewFeedbacksCount(): number {
    return this.feedbacks().filter(f => f.status === 'nouveau').length;
  }

  getInProgressFeedbacksCount(): number {
    return this.feedbacks().filter(f => f.status === 'en_cours').length;
  }

  getResolvedFeedbacksCount(): number {
    return this.feedbacks().filter(f => f.status === 'resolu').length;
  }

  filteredFeedbacks = computed(() => {
    let filtered = this.feedbacks();
    
    // Filtrage par terme de recherche
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(feedback => 
        feedback.userName.toLowerCase().includes(term) ||
        feedback.message.toLowerCase().includes(term) ||
        feedback.category.toLowerCase().includes(term)
      );
    }
    
    // Filtrage par statut
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(feedback => feedback.status === this.selectedStatus());
    }
    
    // Filtrage par priorité (catégorie)
    if (this.selectedPriority() !== 'all') {
      filtered = filtered.filter(feedback => feedback.category === this.selectedPriority());
    }
    
    return filtered;
  });

  // Méthodes CRUD
  openCreateModal(): void {
    this.feedbackForm.reset({
      userId: 1,
      userName: '',
      message: '',
      rating: 5,
      status: 'nouveau',
      category: 'autre'
    });
    this.showCreateModal.set(true);
  }

  openEditModal(feedback: Feedback): void {
    this.selectedFeedback.set(feedback);
    this.feedbackForm.patchValue({
      userId: feedback.userId,
      userName: feedback.userName,
      message: feedback.message,
      rating: feedback.rating,
      status: feedback.status,
      category: feedback.category
    });
    this.showEditModal.set(true);
  }

  openDeleteModal(feedback: Feedback): void {
    this.selectedFeedback.set(feedback);
    this.showDeleteModal.set(true);
  }

  viewFeedback(feedback: Feedback): void {
    this.selectedFeedback.set(feedback);
    this.showViewModal.set(true);
  }

  closeModals(): void {
    this.showCreateModal.set(false);
    this.showEditModal.set(false);
    this.showDeleteModal.set(false);
    this.showViewModal.set(false);
    this.selectedFeedback.set(null);
  }

  createFeedback(): void {
    if (this.feedbackForm.valid) {
      const newFeedback: Feedback = {
        id: Date.now(),
        ...this.feedbackForm.value,
        date: new Date().toISOString()
      };
      
      this.feedbacks.update(feedbacks => [...feedbacks, newFeedback]);
      this.closeModals();
    }
  }

  updateFeedback(): void {
    if (this.feedbackForm.valid && this.selectedFeedback()) {
      const updatedFeedback: Feedback = {
        ...this.selectedFeedback()!,
        ...this.feedbackForm.value
      };
      
      this.feedbacks.update(feedbacks => 
        feedbacks.map(f => f.id === updatedFeedback.id ? updatedFeedback : f)
      );
      this.closeModals();
    }
  }

  deleteFeedbackFromModal(): void {
    if (this.selectedFeedback()) {
      this.feedbacks.update(feedbacks => 
        feedbacks.filter(f => f.id !== this.selectedFeedback()!.id)
      );
      this.closeModals();
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.feedbackForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.feedbackForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return 'Ce champ est requis';
      if (field.errors['minlength']) return `Minimum ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['min']) return `Minimum ${field.errors['min'].min}`;
      if (field.errors['max']) return `Maximum ${field.errors['max'].max}`;
    }
    return '';
  }

  exportData(): void {
    const data = {
      feedbacks: this.feedbacks(),
      exportDate: new Date().toISOString(),
      totalFeedbacks: this.feedbacks().length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feedbacks_export_${new Date().getTime()}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}