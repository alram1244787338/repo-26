import { DoughBatchService } from '../../src/services/dough-batch.service';
import { DoughBatch } from '../../src/models/types';
import { initializeSqlJs, initializeDatabase } from '../../src/database';

beforeAll(async () => {
  await initializeSqlJs();
  initializeDatabase();
});

describe('DoughBatchService', () => {
  let service: DoughBatchService;

  beforeEach(() => {
    service = new DoughBatchService();
  });

  describe('validateFermentationTime', () => {
    it('should return valid for fermentation time between 30 and 480 minutes', () => {
      const result = service.validateFermentationTime(120);
      expect(result.valid).toBe(true);
      expect(result.message).toBe('醒发时间符合要求');
    });

    it('should return invalid for fermentation time less than 30 minutes', () => {
      const result = service.validateFermentationTime(20);
      expect(result.valid).toBe(false);
      expect(result.message).toBe('醒发时间不能少于30分钟');
    });

    it('should return invalid for fermentation time more than 480 minutes', () => {
      const result = service.validateFermentationTime(500);
      expect(result.valid).toBe(false);
      expect(result.message).toBe('醒发时间不能超过480分钟');
    });
  });

  describe('getAllDoughBatches', () => {
    it('should return array of dough batches', () => {
      const result = service.getAllDoughBatches();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
