export interface Reward {
  id: number;
  nom: string; // Nom de la récompense (utilisé dans le template)
  title?: string; // Alias pour compatibilité
  description: string;
  points: number; // Points requis (utilisé dans le template)
  pointsRequired?: number; // Alias pour compatibilité
  pointsRequis: number; // Alias pour la compatibilité avec le template
  valeur: number; // Valeur de la récompense (utilisé dans le template)
  value?: number; // Alias pour compatibilité
  currency?: 'XOF' | 'EUR' | 'USD';
  categorie: 'cashback' | 'reduction' | 'cadeau' | 'experience'; // Catégorie (utilisé dans le template)
  category?: string; // Alias pour compatibilité
  imageUrl?: string;
  isActive?: boolean; // Alias pour statut === 'actif'
  statut: 'actif' | 'inactif' | 'epuise' | 'expire'; // Statut avec toutes les valeurs possibles
  type: 'cashback' | 'reduction' | 'cadeau' | 'autre'; // Type de récompense
  dateCreation: string; // Date de création (utilisé dans le template)
  createdAt?: string; // Alias pour compatibilité
  dateExpiration?: string; // Date d'expiration optionnelle
  updatedAt?: string;
  conditions?: string; // Conditions d'utilisation
  utilisations: number; // Nombre d'utilisations
  limiteUtilisations?: number; // Limite d'utilisations
  isLimited?: boolean;
  quantity?: number;
  redeemedCount?: number;
  validFrom?: string;
  validUntil?: string;
}

export interface RewardCategory {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
}

export interface RewardRedemption {
  id: number;
  userId: number;
  rewardId: number;
  pointsUsed: number;
  redeemedAt: string;
  status: 'pending' | 'completed' | 'cancelled';
  code?: string;
  expiresAt?: string;
}
