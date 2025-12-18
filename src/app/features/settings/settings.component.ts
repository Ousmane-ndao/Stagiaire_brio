import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './settings.component.html'
})
export class SettingsComponent implements OnInit {
  isLoading = signal(true);
  settingsForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.settingsForm = this.fb.group({
      siteName: ['BrioReward', Validators.required],
      siteEmail: ['contact@brioreward.com', [Validators.required, Validators.email]],
      sitePhone: ['+33 1 23 45 67 89', Validators.required],
      commissionRate: [10, [Validators.required, Validators.min(0), Validators.max(100)]],
      minTransactionAmount: [5, [Validators.required, Validators.min(0)]],
      maxTransactionAmount: [1000, [Validators.required, Validators.min(0)]],
      enableNotifications: [true],
      enableEmailAlerts: [true],
      maintenanceMode: [false]
    });
  }

  ngOnInit(): void {
    this.loadSettings();
  }

  private loadSettings(): void {
    this.isLoading.set(true);
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1000);
  }

  saveSettings(): void {
    if (this.settingsForm.valid) {
      console.log('Paramètres sauvegardés:', this.settingsForm.value);
      // Ici vous ajouteriez la logique pour sauvegarder les paramètres
    }
  }

  resetSettings(): void {
    this.settingsForm.reset();
    this.settingsForm.patchValue({
      siteName: 'BrioReward',
      siteEmail: 'contact@brioreward.com',
      sitePhone: '+33 1 23 45 67 89',
      commissionRate: 10,
      minTransactionAmount: 5,
      maxTransactionAmount: 1000,
      enableNotifications: true,
      enableEmailAlerts: true,
      maintenanceMode: false
    });
  }
}