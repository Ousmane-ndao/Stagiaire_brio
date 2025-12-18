import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'brio-theme';
  
  // Signal pour le thème actuel
  private themeSignal = signal<'light' | 'dark'>('light');
  
  // Computed pour vérifier si c'est le mode sombre
  isDarkMode = computed(() => this.themeSignal() === 'dark');
  
  // Computed pour obtenir le thème actuel
  currentTheme = computed(() => this.themeSignal());

  constructor() {
    this.initializeTheme();
  }

  private initializeTheme(): void {
    // Récupérer le thème depuis le localStorage ou utiliser la préférence système
    const savedTheme = localStorage.getItem(this.THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const initialTheme = savedTheme ? (savedTheme as 'light' | 'dark') : (prefersDark ? 'dark' : 'light');
    
    this.setTheme(initialTheme);
  }

  toggleTheme(): void {
    const newTheme = this.themeSignal() === 'light' ? 'dark' : 'light';
    console.log('Toggling theme from', this.themeSignal(), 'to', newTheme);
    this.setTheme(newTheme);
  }

  setTheme(theme: 'light' | 'dark'): void {
    console.log('Setting theme to:', theme);
    this.themeSignal.set(theme);
    this.applyTheme(theme);
    localStorage.setItem(this.THEME_KEY, theme);
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    const root = document.documentElement;
    console.log('Applying theme:', theme, 'to document element');
    
    if (theme === 'dark') {
      root.classList.add('dark');
      console.log('Added dark class to document');
    } else {
      root.classList.remove('dark');
      console.log('Removed dark class from document');
    }
    
    console.log('Document classes:', root.classList.toString());
  }

  // Méthode pour obtenir l'icône du thème actuel
  getThemeIcon(): string {
    return this.isDarkMode() ? 'sun' : 'moon';
  }

  // Méthode pour obtenir le texte du thème actuel
  getThemeText(): string {
    return this.isDarkMode() ? 'Mode clair' : 'Mode sombre';
  }
}