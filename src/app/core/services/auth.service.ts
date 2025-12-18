import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, throwError, of } from 'rxjs';
import { tap, catchError, map, delay } from 'rxjs/operators';
import { AuthUser, LoginRequest, LoginResponse, RegisterRequest, ForgotPasswordRequest, ResetPasswordRequest, OtpVerificationRequest } from '../models';
import { ApiService } from './api.service';
import { APP_CONSTANTS } from '../../shared/constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'brio_auth_token';
  private readonly REFRESH_TOKEN_KEY = 'brio_refresh_token';
  private readonly USER_KEY = 'brio_user';

  private isAuthenticated = signal(false);
  private currentUser = signal<AuthUser | null>(null);
  private token = signal<string | null>(null);
  private refreshToken = signal<string | null>(null);

  // Computed properties
  public isLoggedIn = computed(() => this.isAuthenticated());
  public user = computed(() => this.currentUser());
  public userRole = computed(() => this.currentUser()?.role || null);
  public isAdmin = computed(() => this.userRole() === 'admin');
  public isOperator = computed(() => this.userRole() === 'opérateur');
  public isSupervisor = computed(() => this.userRole() === 'superviseur');

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    const user = localStorage.getItem(this.USER_KEY);
    
    if (token && user) {
      try {
        this.token.set(token);
        this.currentUser.set(JSON.parse(user));
        this.isAuthenticated.set(true);
      } catch (error) {
        this.clearAuthData();
      }
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.apiService.post<LoginResponse>(
      APP_CONSTANTS.API_ENDPOINTS.AUTH.SIGN_IN,
      credentials
    ).pipe(
      tap(response => {
        this.setAuthData(response);
      }),
      catchError(error => {
        // Mode fallback : utiliser les données mockées si l'API n'est pas disponible (développement)
        if (error?.status === 404 || error?.originalError?.status === 404) {
          console.warn('API non disponible, utilisation du mode mock pour le développement');
          return this.mockLogin(credentials);
        }
        const message = error?.message || error?.error?.message || 'Erreur de connexion';
        return throwError(() => new Error(message));
      })
    );
  }

  private mockLogin(credentials: LoginRequest): Observable<LoginResponse> {
    // Mock data pour différents utilisateurs (mode développement)
    const mockUsers: Record<string, { user: AuthUser; password: string }> = {
      'admin@brio.com': {
        user: {
          id: 1,
          prenom: 'Admin',
          nom: 'Brio',
          email: 'admin@brio.com',
          role: 'admin',
          dateCreation: '2025-01-01',
          isActive: true
        },
        password: 'admin123'
      },
      'operateur@brio.com': {
        user: {
          id: 2,
          prenom: 'Opérateur',
          nom: 'Brio',
          email: 'operateur@brio.com',
          role: 'opérateur',
          dateCreation: '2025-01-01',
          isActive: true
        },
        password: 'operateur123'
      },
      'superviseur@brio.com': {
        user: {
          id: 3,
          prenom: 'Superviseur',
          nom: 'Brio',
          email: 'superviseur@brio.com',
          role: 'superviseur',
          dateCreation: '2025-01-01',
          isActive: true
        },
        password: 'superviseur123'
      }
    };

    // Normaliser l'email (minuscules, sans espaces)
    const normalizedEmail = credentials.email?.toLowerCase().trim();
    const userData = mockUsers[normalizedEmail || ''];
    
    // Vérifier si l'utilisateur existe
    if (!userData) {
      console.warn('Utilisateur non trouvé:', normalizedEmail);
      return throwError(() => new Error('Email ou mot de passe incorrect'));
    }

    // Vérifier le mot de passe
    if (userData.password !== credentials.password) {
      console.warn('Mot de passe incorrect pour:', normalizedEmail);
      return throwError(() => new Error('Email ou mot de passe incorrect'));
    }

    // Vérifier si le compte est actif
    if (!userData.user.isActive) {
      return throwError(() => new Error('Compte désactivé'));
    }

    const response: LoginResponse = {
      user: userData.user,
      token: 'mock_jwt_token_' + Date.now(),
      refreshToken: 'mock_refresh_token_' + Date.now()
    };

    this.setAuthData(response);
    return of(response).pipe(delay(500));
  }

  register(userData: RegisterRequest): Observable<{ message: string }> {
    return this.apiService.post<{ message: string }>(
      APP_CONSTANTS.API_ENDPOINTS.AUTH.SIGN_UP,
      userData
    ).pipe(
      catchError(error => {
        // Mode fallback : simuler une inscription réussie si l'API n'est pas disponible
        if (error?.status === 404 || error?.originalError?.status === 404) {
          console.warn('API non disponible, mode mock pour l\'inscription');
          return of({ message: 'Compte créé avec succès (mode développement)' }).pipe(delay(500));
        }
        const message = error?.message || error?.error?.message || 'Erreur d\'inscription';
        return throwError(() => new Error(message));
      })
    );
  }

  forgotPassword(request: ForgotPasswordRequest): Observable<{ message: string }> {
    return this.apiService.post<{ message: string }>(
      APP_CONSTANTS.API_ENDPOINTS.AUTH.PASSWORD_RESET,
      request
    ).pipe(
      catchError(error => {
        // Mode fallback : simuler l'envoi d'email si l'API n'est pas disponible
        if (error?.status === 404 || error?.originalError?.status === 404) {
          console.warn('API non disponible, mode mock pour forgot password');
          return of({ message: 'Code OTP envoyé à votre adresse email (mode développement)' }).pipe(delay(500));
        }
        const message = error?.message || error?.error?.message || 'Erreur lors de l\'envoi de l\'email';
        return throwError(() => new Error(message));
      })
    );
  }

  verifyOtp(request: OtpVerificationRequest): Observable<{ message: string; token: string }> {
    return this.apiService.post<{ message: string; token: string }>(
      APP_CONSTANTS.API_ENDPOINTS.AUTH.VERIFY_OTP,
      request
    ).pipe(
      catchError(error => {
        // Mode fallback : accepter n'importe quel code OTP en développement
        if (error?.status === 404 || error?.originalError?.status === 404) {
          console.warn('API non disponible, mode mock pour verify OTP');
          return of({ 
            message: 'Code OTP vérifié avec succès (mode développement)',
            token: 'mock_reset_token_' + Date.now()
          }).pipe(delay(500));
        }
        const message = error?.message || error?.error?.message || 'Code OTP invalide';
        return throwError(() => new Error(message));
      })
    );
  }

  resetPassword(request: ResetPasswordRequest): Observable<{ message: string }> {
    return this.apiService.post<{ message: string }>(
      APP_CONSTANTS.API_ENDPOINTS.AUTH.RESET_PASSWORD,
      request
    ).pipe(
      catchError(error => {
        // Mode fallback : simuler la réinitialisation si l'API n'est pas disponible
        if (error?.status === 404 || error?.originalError?.status === 404) {
          console.warn('API non disponible, mode mock pour reset password');
          return of({ message: 'Mot de passe réinitialisé avec succès (mode développement)' }).pipe(delay(500));
        }
        const message = error?.message || error?.error?.message || 'Erreur lors de la réinitialisation';
        return throwError(() => new Error(message));
      })
    );
  }

  logout(): Observable<void> | void {
    const token = this.token();
    if (token) {
      return this.apiService.post<void>(
        APP_CONSTANTS.API_ENDPOINTS.AUTH.LOGOUT,
        {}
      ).pipe(
        tap(() => {
          this.clearAuthData();
          this.router.navigate(['/login']);
        }),
        catchError(() => {
          // Même en cas d'erreur, on se déconnecte localement
          this.clearAuthData();
          this.router.navigate(['/login']);
          return throwError(() => new Error('Erreur lors de la déconnexion'));
        })
      );
    } else {
      this.clearAuthData();
      this.router.navigate(['/login']);
    }
  }

  refreshAuthToken(): Observable<{ token: string; refreshToken: string }> {
    const currentRefreshToken = this.refreshToken();
    if (!currentRefreshToken) {
      return throwError(() => new Error('Aucun refresh token disponible'));
    }

    return this.apiService.post<{ token: string; refreshToken: string }>(
      APP_CONSTANTS.API_ENDPOINTS.AUTH.REFRESH,
      { refreshToken: currentRefreshToken }
    ).pipe(
      tap(tokens => {
        this.token.set(tokens.token);
        this.refreshToken.set(tokens.refreshToken);
        localStorage.setItem(this.TOKEN_KEY, tokens.token);
        localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refreshToken);
      }),
      catchError(error => {
        // Si le refresh token est invalide, on déconnecte l'utilisateur
        this.clearAuthData();
        this.router.navigate(['/login']);
        return throwError(() => error);
      })
    );
  }

  getToken(): string | null {
    return this.token();
  }

  getRefreshToken(): string | null {
    return this.refreshToken();
  }

  hasPermission(permission: string): boolean {
    const user = this.currentUser();
    if (!user) return false;

    const permissions: Record<string, string[]> = {
      'admin': ['*'], // Tous les droits
      'opérateur': ['users.read', 'users.create', 'users.update', 'transactions.read', 'transactions.update', 'rewards.read', 'rewards.create', 'rewards.update', 'partners.read', 'partners.create', 'partners.update', 'payments.read', 'feedbacks.read', 'feedbacks.update'],
      'superviseur': ['users.read', 'transactions.read', 'rewards.read', 'partners.read', 'payments.read', 'logs.read', 'statistics.read', 'feedbacks.read']
    };

    const userPermissions = permissions[user.role] || [];
    return userPermissions.includes('*') || userPermissions.includes(permission);
  }

  canAccess(route: string): boolean {
    const routePermissions: Record<string, string> = {
      '/dashboard': 'dashboard.read',
      '/users': 'users.read',
      '/transactions': 'transactions.read',
      '/rewards': 'rewards.read',
      '/partners': 'partners.read',
      '/payments': 'payments.read',
      '/logs': 'logs.read',
      '/statistics': 'statistics.read',
      '/feedbacks': 'feedbacks.read',
      '/settings': 'settings.read'
    };

    const permission = routePermissions[route];
    return permission ? this.hasPermission(permission) : true;
  }

  private setAuthData(response: LoginResponse): void {
    this.token.set(response.token);
    this.refreshToken.set(response.refreshToken);
    this.currentUser.set(response.user);
    this.isAuthenticated.set(true);

    localStorage.setItem(this.TOKEN_KEY, response.token);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
  }

  private clearAuthData(): void {
    this.token.set(null);
    this.refreshToken.set(null);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);

    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

}
