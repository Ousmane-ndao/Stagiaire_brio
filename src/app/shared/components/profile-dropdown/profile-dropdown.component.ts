import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-profile-dropdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center" [class.gap-3]="isSidebarOpen()" [class.justify-center]="!isSidebarOpen()">
      <!-- Avatar -->
      <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center shadow-lg"
           [class.mr-3]="isSidebarOpen()">
        <span class="text-white font-bold text-sm">
          {{ authService.user()?.prenom?.charAt(0) }}{{ authService.user()?.nom?.charAt(0) }}
        </span>
      </div>
      
      @if (isSidebarOpen()) {
        <div class="flex-1 min-w-0">
        <p class="text-base font-semibold truncate text-foreground">
          {{ authService.user()?.prenom }} {{ authService.user()?.nom }}
        </p>
        <p class="text-sm truncate text-muted capitalize font-medium">
          {{ authService.user()?.role }}
        </p>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ProfileDropdownComponent {
  @Input() isSidebarOpen = signal(true);

  constructor(public authService: AuthService) {}
}
