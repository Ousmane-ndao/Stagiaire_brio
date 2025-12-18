import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { APP_CONSTANTS } from '../../shared/constants/app.constants';
import { User } from '../models';

export interface CreateUserRequest {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  role: 'admin' | 'opérateur' | 'superviseur' | 'client';
  statut?: 'actif' | 'inactif' | 'en_attente';
  password: string;
}

export interface UpdateUserRequest {
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  role?: 'admin' | 'opérateur' | 'superviseur' | 'client';
  statut?: 'actif' | 'inactif' | 'en_attente';
  password?: string;
}

export interface UsersListResponse {
  users: User[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(private apiService: ApiService) {}

  /**
   * Récupère la liste de tous les utilisateurs
   */
  getUsers(params?: { page?: number; pageSize?: number; role?: string; statut?: string }): Observable<UsersListResponse> {
    return this.apiService.get<UsersListResponse>(
      APP_CONSTANTS.API_ENDPOINTS.USER.LIST,
      params || {}
    );
  }

  /**
   * Récupère un utilisateur par son ID
   */
  getUserById(id: number): Observable<User> {
    return this.apiService.get<User>(
      APP_CONSTANTS.API_ENDPOINTS.USER.BY_ID,
      {},
      { id },
      false
    );
  }

  /**
   * Crée un nouvel utilisateur
   */
  createUser(userData: CreateUserRequest): Observable<User> {
    return this.apiService.post<User>(
      APP_CONSTANTS.API_ENDPOINTS.USER.CREATE,
      userData
    );
  }

  /**
   * Met à jour un utilisateur
   */
  updateUser(id: number, userData: UpdateUserRequest): Observable<User> {
    return this.apiService.put<User>(
      APP_CONSTANTS.API_ENDPOINTS.USER.UPDATE_BRIO,
      userData,
      {},
      { id },
      false
    );
  }

  /**
   * Supprime un utilisateur
   */
  deleteUser(id: number): Observable<{ message: string }> {
    return this.apiService.delete<{ message: string }>(
      APP_CONSTANTS.API_ENDPOINTS.USER.DELETE_BRIO,
      {},
      { id },
      false
    );
  }

  /**
   * Active ou désactive un utilisateur
   */
  toggleUserStatus(id: number): Observable<User> {
    return this.apiService.patch<User>(
      APP_CONSTANTS.API_ENDPOINTS.USER.TOGGLE_STATUS,
      {},
      {},
      { id },
      false
    );
  }

  /**
   * Recherche des utilisateurs
   */
  searchUsers(searchTerm: string, filters?: { role?: string; statut?: string }): Observable<User[]> {
    const params: any = { search: searchTerm, ...filters };
    return this.apiService.get<UsersListResponse>(
      APP_CONSTANTS.API_ENDPOINTS.USER.LIST,
      params
    ).pipe(
      map(response => response.users || [])
    );
  }
}
