import { LossReason } from '../models/types';
import { LossReasonRepository } from '../repositories';

export class LossReasonService {
  private lossReasonRepo: LossReasonRepository;

  constructor() {
    this.lossReasonRepo = new LossReasonRepository();
  }

  getAllLossReasons(): LossReason[] {
    return this.lossReasonRepo.findAll();
  }

  getLossReasonById(id: string): LossReason | undefined {
    return this.lossReasonRepo.findById(id);
  }

  createLossReason(data: Omit<LossReason, 'created_at' | 'updated_at'>): LossReason {
    return this.lossReasonRepo.create(data);
  }

  updateLossReason(id: string, data: Partial<LossReason>): LossReason | undefined {
    const existing = this.lossReasonRepo.findById(id);
    if (!existing) {
      throw new Error('损耗原因不存在');
    }
    return this.lossReasonRepo.update(id, data);
  }

  deleteLossReason(id: string): boolean {
    return this.lossReasonRepo.delete(id);
  }

  getLossReasonsByCategory(category: string): LossReason[] {
    const allReasons = this.lossReasonRepo.findAll();
    return allReasons.filter(r => r.category === category);
  }

  getLossReasonsBySeverity(severity: string): LossReason[] {
    const allReasons = this.lossReasonRepo.findAll();
    return allReasons.filter(r => r.severity === severity);
  }

  calculateLossReasonStatistics(): {
    total: number;
    by_category: Record<string, number>;
    by_severity: Record<string, number>;
  } {
    const reasons = this.lossReasonRepo.findAll();
    const by_category: Record<string, number> = {};
    const by_severity: Record<string, number> = {};

    reasons.forEach(reason => {
      by_category[reason.category] = (by_category[reason.category] || 0) + 1;
      by_severity[reason.severity] = (by_severity[reason.severity] || 0) + 1;
    });

    return {
      total: reasons.length,
      by_category,
      by_severity
    };
  }
}
