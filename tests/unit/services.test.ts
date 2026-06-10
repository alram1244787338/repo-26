import { v4 as uuidv4 } from 'uuid';
import {
  StoreRepository,
  DailyPlanRepository,
  DoughBatchRepository,
  BakingBatchRepository
} from '../../src/models';
import { AnomalyDetectionService, BakingBatchService, DailyPlanStatusService } from '../../src/services';
import { initializeSqlJs, initializeDatabase } from '../../src/database';

beforeAll(async () => {
  await initializeSqlJs();
  initializeDatabase();
});

describe('Store Repository', () => {
  let storeRepo: StoreRepository;

  beforeEach(() => {
    storeRepo = new StoreRepository();
  });

  it('should create a new store', () => {
    const store = storeRepo.create({
      id: uuidv4(),
      name: '测试门店',
      code: `TEST-${Date.now()}`,
      region: '测试区域',
      manager: '测试管理员',
      status: 'active'
    });
    expect(store.name).toBe('测试门店');
  });

  it('should find all stores', () => {
    const stores = storeRepo.findAll();
    expect(Array.isArray(stores)).toBe(true);
  });

  it('should find store by id', () => {
    const stores = storeRepo.findAll();
    if (stores.length > 0) {
      const found = storeRepo.findById(stores[0].id);
      expect(found).toBeDefined();
      expect(found?.id).toBe(stores[0].id);
    }
  });
});

describe('Daily Plan Repository', () => {
  let dailyPlanRepo: DailyPlanRepository;

  beforeEach(() => {
    dailyPlanRepo = new DailyPlanRepository();
  });

  it('should get statistics', () => {
    const stats = dailyPlanRepo.getStatistics();
    expect(stats).toHaveProperty('total');
    expect(stats).toHaveProperty('by_status');
  });

  it('should find plans by status', () => {
    const plans = dailyPlanRepo.findAll({ status: 'draft' });
    expect(Array.isArray(plans)).toBe(true);
  });
});

describe('Anomaly Detection Service', () => {
  let anomalyService: AnomalyDetectionService;

  beforeEach(() => {
    anomalyService = new AnomalyDetectionService();
  });

  it('should detect stockout risk', () => {
    const result = anomalyService.detectStockoutRisk(
      'STORE-CC-001',
      30,
      '2025-05-25 10:00:00',
      '2025-05-25 11:00:00',
      100
    );
    expect(result).toHaveProperty('is_stockout');
    expect(result).toHaveProperty('risk_level');
    expect(result).toHaveProperty('explanation');
  });

  it('should calculate stockout count', () => {
    const result = anomalyService.calculateStockoutCount('plan-id', ['batch-1', 'batch-2']);
    expect(result).toHaveProperty('total_score');
    expect(result).toHaveProperty('breakdown');
    expect(result).toHaveProperty('recommendations');
  });
});

describe('Baking Batch Service', () => {
  let bakingService: BakingBatchService;

  beforeEach(() => {
    bakingService = new BakingBatchService();
  });

  it('should validate batch import with errors', () => {
    const batches = [
      {
        batch_number: '',
        name: '测试批次',
        oven_id: 'OVEN-01',
        start_time: '2025-05-25 10:00:00',
        end_time: '2025-05-25 12:00:00',
        planned_quantity: 100
      }
    ];
    const result = bakingService.batchImportAndValidate(batches);
    expect(result.total_rows).toBe(1);
    expect(result.failure_count).toBeGreaterThan(0);
    expect(result.results[0].is_valid).toBe(false);
  });

  it('should validate batch import success', () => {
    const batches = [
      {
        batch_number: `B2025-TEST-${Date.now()}`,
        name: '测试批次',
        oven_id: 'OVEN-99',
        start_time: '2025-05-26 10:00:00',
        end_time: '2025-05-26 12:00:00',
        planned_quantity: 100
      }
    ];
    const result = bakingService.batchImportAndValidate(batches);
    expect(result.total_rows).toBe(1);
    expect(result.success_count).toBe(1);
    expect(result.results[0].is_valid).toBe(true);
  });
});

describe('Daily Plan Status Service', () => {
  let statusService: DailyPlanStatusService;

  beforeEach(() => {
    statusService = new DailyPlanStatusService();
  });

  it('should reject invalid status transition', () => {
    const result = statusService.transitionStatus('invalid-id', 'closed', 'test');
    expect(result.success).toBe(false);
    expect(result.message).toContain('不存在');
  });

  it('should allow valid status transition', () => {
    const dailyPlanRepo = new DailyPlanRepository();
    const plans = dailyPlanRepo.findAll();
    if (plans.length > 0) {
      const plan = plans[0];
      if (plan.status === 'draft') {
        const result = statusService.transitionStatus(plan.id, 'submitted', 'test-operator');
        expect(result.success).toBe(true);
      }
    }
  });
});