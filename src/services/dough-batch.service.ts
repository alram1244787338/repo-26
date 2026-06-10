import { DoughBatch } from '../models/types';
import { DoughBatchRepository } from '../repositories';

export class DoughBatchService {
  private doughBatchRepo: DoughBatchRepository;

  constructor() {
    this.doughBatchRepo = new DoughBatchRepository();
  }

  getAllDoughBatches(): DoughBatch[] {
    return this.doughBatchRepo.findAll();
  }

  getDoughBatchById(id: string): DoughBatch | undefined {
    return this.doughBatchRepo.findById(id);
  }

  createDoughBatch(data: Omit<DoughBatch, 'created_at' | 'updated_at'>): DoughBatch {
    const existing = this.doughBatchRepo.findByBatchNumber(data.batch_number);
    if (existing) {
      throw new Error(`面团批次编号 ${data.batch_number} 已存在`);
    }
    return this.doughBatchRepo.create(data);
  }

  updateDoughBatch(id: string, data: Partial<DoughBatch>): DoughBatch | undefined {
    const existing = this.doughBatchRepo.findById(id);
    if (!existing) {
      throw new Error('面团批次不存在');
    }
    return this.doughBatchRepo.update(id, data);
  }

  deleteDoughBatch(id: string): boolean {
    return this.doughBatchRepo.delete(id);
  }

  findDoughBatchesByStatus(status: string): DoughBatch[] {
    return this.doughBatchRepo.findByStatus(status);
  }

  validateFermentationTime(fermentationTime: number): { valid: boolean; message: string } {
    if (fermentationTime < 30) {
      return { valid: false, message: '醒发时间不能少于30分钟' };
    }
    if (fermentationTime > 480) {
      return { valid: false, message: '醒发时间不能超过480分钟' };
    }
    return { valid: true, message: '醒发时间符合要求' };
  }

  batchImportDoughBatches(batches: Omit<DoughBatch, 'created_at' | 'updated_at'>[]): {
    total_rows: number;
    success_count: number;
    failure_count: number;
    results: any[];
  } {
    const results: any[] = [];
    let successCount = 0;
    let failureCount = 0;

    batches.forEach((batch, index) => {
      const errors: string[] = [];
      const warnings: string[] = [];

      if (!batch.batch_number) {
        errors.push('批次编号不能为空');
      }
      if (!batch.name) {
        errors.push('名称不能为空');
      }
      if (batch.fermentation_time && batch.fermentation_time < 30) {
        warnings.push('醒发时间少于30分钟，建议调整');
      }

      if (errors.length > 0) {
        failureCount++;
        results.push({
          row_number: index + 1,
          batch_number: batch.batch_number || '',
          is_valid: false,
          errors,
          warnings
        });
      } else {
        try {
          this.createDoughBatch(batch);
          successCount++;
          results.push({
            row_number: index + 1,
            batch_number: batch.batch_number,
            is_valid: true,
            errors: [],
            warnings
          });
        } catch (error: any) {
          failureCount++;
          results.push({
            row_number: index + 1,
            batch_number: batch.batch_number,
            is_valid: false,
            errors: [error.message],
            warnings
          });
        }
      }
    });

    return {
      total_rows: batches.length,
      success_count: successCount,
      failure_count: failureCount,
      results
    };
  }
}
