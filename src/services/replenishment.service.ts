import { ReplenishmentSuggestion } from '../models/types';
import { ReplenishmentSuggestionRepository } from '../repositories';

export class ReplenishmentSuggestionService {
  private replenishmentRepo: ReplenishmentSuggestionRepository;

  constructor() {
    this.replenishmentRepo = new ReplenishmentSuggestionRepository();
  }

  getAllReplenishments(): ReplenishmentSuggestion[] {
    return this.replenishmentRepo.findAll();
  }

  getReplenishmentById(id: string): ReplenishmentSuggestion | undefined {
    return this.replenishmentRepo.findById(id);
  }

  createReplenishment(data: Omit<ReplenishmentSuggestion, 'created_at' | 'updated_at'>): ReplenishmentSuggestion {
    return this.replenishmentRepo.create(data);
  }

  updateReplenishment(id: string, data: Partial<ReplenishmentSuggestion>): ReplenishmentSuggestion | undefined {
    const existing = this.replenishmentRepo.findById(id);
    if (!existing) {
      throw new Error('补货建议不存在');
    }
    return this.replenishmentRepo.update(id, data);
  }

  deleteReplenishment(id: string): boolean {
    return this.replenishmentRepo.delete(id);
  }

  getReplenishmentsByStore(storeId: string): ReplenishmentSuggestion[] {
    const allSuggestions = this.replenishmentRepo.findAll();
    return allSuggestions.filter(s => s.store_id === storeId);
  }

  getReplenishmentsByStatus(status: string): ReplenishmentSuggestion[] {
    const allSuggestions = this.replenishmentRepo.findAll();
    return allSuggestions.filter(s => s.status === status);
  }

  calculateSuggestedReplenishment(
    currentStock: number,
    averageSales: number,
    safetyStock: number
  ): number {
    const recommended = averageSales * 3 - currentStock + safetyStock;
    return Math.max(0, Math.round(recommended));
  }

  getHighPriorityReplenishments(): ReplenishmentSuggestion[] {
    const allSuggestions = this.replenishmentRepo.findAll();
    return allSuggestions.filter(s => s.priority === 'high' && s.status === 'pending');
  }
}
