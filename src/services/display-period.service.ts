import { DisplayPeriod } from '../models/types';
import { DisplayPeriodRepository } from '../repositories';

export class DisplayPeriodService {
  private displayPeriodRepo: DisplayPeriodRepository;

  constructor() {
    this.displayPeriodRepo = new DisplayPeriodRepository();
  }

  getAllDisplayPeriods(): DisplayPeriod[] {
    return this.displayPeriodRepo.findAll();
  }

  getDisplayPeriodById(id: string): DisplayPeriod | undefined {
    return this.displayPeriodRepo.findById(id);
  }

  createDisplayPeriod(data: Omit<DisplayPeriod, 'created_at' | 'updated_at'>): DisplayPeriod {
    return this.displayPeriodRepo.create(data);
  }

  updateDisplayPeriod(id: string, data: Partial<DisplayPeriod>): DisplayPeriod | undefined {
    const existing = this.displayPeriodRepo.findById(id);
    if (!existing) {
      throw new Error('陈列时段不存在');
    }
    return this.displayPeriodRepo.update(id, data);
  }

  deleteDisplayPeriod(id: string): boolean {
    return this.displayPeriodRepo.delete(id);
  }

  findByStatus(status: string): DisplayPeriod[] {
    return this.displayPeriodRepo.findByStatus(status);
  }

  validateTimeRange(startTime: string, endTime: string): { valid: boolean; message: string } {
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      return { valid: false, message: '开始时间必须早于结束时间' };
    }

    const duration = (end.getTime() - start.getTime()) / (1000 * 60);
    if (duration < 30) {
      return { valid: false, message: '陈列时段至少30分钟' };
    }

    if (duration > 480) {
      return { valid: false, message: '陈列时段最长8小时' };
    }

    return { valid: true, message: '时间范围符合要求' };
  }

  calculateDailyLossRate(period: DisplayPeriod): number {
    if (!period.planned_quantity || period.planned_quantity === 0) {
      return 0;
    }
    return (period.actual_loss / period.planned_quantity) * 100;
  }

  getDisplayPeriodsWithLossRate(): any[] {
    const periods = this.displayPeriodRepo.findAll();
    return periods.map(period => ({
      ...period,
      loss_rate: this.calculateDailyLossRate(period)
    }));
  }
}
