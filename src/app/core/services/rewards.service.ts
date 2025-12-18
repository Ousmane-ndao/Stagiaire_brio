import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { APP_CONSTANTS } from '../../shared/constants/app.constants';
import { Reward } from '../models';

export interface CreateRewardRequest {
  nom: string;
  description: string;
  points: number;
  valeur: number;
  categorie: 'cashback' | 'reduction' | 'cadeau' | 'experience';
  statut: 'actif' | 'inactif' | 'epuise' | 'expire';
  dateExpiration?: string;
  conditions?: string;
  limiteUtilisations?: number;
  imageUrl?: string;
}

export interface UpdateRewardRequest {
  nom?: string;
  description?: string;
  points?: number;
  valeur?: number;
  categorie?: 'cashback' | 'reduction' | 'cadeau' | 'experience';
  statut?: 'actif' | 'inactif' | 'epuise' | 'expire';
  dateExpiration?: string;
  conditions?: string;
  limiteUtilisations?: number;
  imageUrl?: string;
}

export interface RewardsListResponse {
  rewards: Reward[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root'
})
export class RewardsService {
  constructor(private apiService: ApiService) {}

  /**
   * Récupère la liste de toutes les récompenses
   */
  getRewards(params?: { page?: number; pageSize?: number; categorie?: string; statut?: string }): Observable<RewardsListResponse> {
    return this.apiService.get<RewardsListResponse>(
      APP_CONSTANTS.API_ENDPOINTS.REWARDS.LIST,
      params || {}
    ).pipe(
      map(response => ({
        ...response,
        rewards: this.mapRewardsArray(response.rewards || (Array.isArray(response) ? response : []))
      }))
    );
  }

  /**
   * Mappe les données de l'API vers le format Reward
   */
  private mapReward(reward: any): Reward {
    return {
      ...reward,
      nom: reward.nom || reward.title || '',
      points: reward.points || reward.pointsRequired || 0,
      pointsRequis: reward.pointsRequis || reward.points || reward.pointsRequired || 0,
      valeur: reward.valeur || reward.value || 0,
      categorie: reward.categorie || reward.category || 'cashback',
      dateCreation: reward.dateCreation || reward.createdAt || new Date().toISOString(),
      utilisations: reward.utilisations || reward.redeemedCount || 0,
      statut: reward.statut || (reward.isActive ? 'actif' : 'inactif'),
      type: reward.type || reward.categorie || reward.category || 'autre'
    };
  }

  /**
   * Mappe un tableau de récompenses
   */
  private mapRewardsArray(rewards: any[]): Reward[] {
    return rewards.map(r => this.mapReward(r));
  }

  /**
   * Récupère une récompense par son ID
   */
  getRewardById(id: number): Observable<Reward> {
    return this.apiService.get<Reward>(
      APP_CONSTANTS.API_ENDPOINTS.REWARDS.BY_ID,
      {},
      { id },
      false
    ).pipe(
      map(reward => this.mapReward(reward))
    );
  }

  /**
   * Crée une nouvelle récompense
   */
  createReward(rewardData: CreateRewardRequest): Observable<Reward> {
    return this.apiService.post<Reward>(
      APP_CONSTANTS.API_ENDPOINTS.REWARDS.CREATE,
      rewardData
    ).pipe(
      map(reward => this.mapReward(reward))
    );
  }

  /**
   * Met à jour une récompense
   */
  updateReward(id: number, rewardData: UpdateRewardRequest): Observable<Reward> {
    return this.apiService.put<Reward>(
      APP_CONSTANTS.API_ENDPOINTS.REWARDS.UPDATE,
      rewardData,
      {},
      { id },
      false
    ).pipe(
      map(reward => this.mapReward(reward))
    );
  }

  /**
   * Supprime une récompense
   */
  deleteReward(id: number): Observable<{ message: string }> {
    return this.apiService.delete<{ message: string }>(
      APP_CONSTANTS.API_ENDPOINTS.REWARDS.DELETE,
      {},
      { id },
      false
    );
  }

  /**
   * Active ou désactive une récompense
   */
  toggleRewardStatus(id: number): Observable<Reward> {
    return this.apiService.patch<Reward>(
      APP_CONSTANTS.API_ENDPOINTS.REWARDS.TOGGLE_STATUS,
      {},
      {},
      { id },
      false
    ).pipe(
      map(reward => this.mapReward(reward))
    );
  }

  /**
   * Recherche des récompenses
   */
  searchRewards(searchTerm: string, filters?: { categorie?: string; statut?: string }): Observable<Reward[]> {
    const params: any = { search: searchTerm, ...filters };
    return this.apiService.get<RewardsListResponse>(
      APP_CONSTANTS.API_ENDPOINTS.REWARDS.LIST,
      params
    ).pipe(
      map(response => this.mapRewardsArray(response.rewards || (Array.isArray(response) ? response : [])))
    );
  }
}
