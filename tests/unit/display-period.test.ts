import { DisplayPeriodService } from '../../src/services/display-period.service';
import { initializeSqlJs, initializeDatabase } from '../../src/database';

beforeAll(async () => {
  await initializeSqlJs();
  initializeDatabase();
});

describe('DisplayPeriodService', () => {
  let service: DisplayPeriodService;

  beforeEach(() => {
    service = new DisplayPeriodService();
  });

  describe('validateTimeRange', () => {
    it('should return valid for correct time range', () => {
      const result = service.validateTimeRange('2025-05-25 08:00:00', '2025-05-25 12:00:00');
      expect(result.valid).toBe(true);
      expect(result.message).toBe('时间范围符合要求');
    });

    it('should return invalid when start time is after end time', () => {
      const result = service.validateTimeRange('2025-05-25 14:00:00', '2025-05-25 12:00:00');
      expect(result.valid).toBe(false);
      expect(result.message).toBe('开始时间必须早于结束时间');
    });

    it('should return invalid when duration is less than 30 minutes', () => {
      const result = service.validateTimeRange('2025-05-25 08:00:00', '2025-05-25 08:20:00');
      expect(result.valid).toBe(false);
      expect(result.message).toBe('陈列时段至少30分钟');
    });

    it('should return invalid when duration is more than 8 hours', () => {
      const result = service.validateTimeRange('2025-05-25 08:00:00', '2025-05-25 20:00:00');
      expect(result.valid).toBe(false);
      expect(result.message).toBe('陈列时段最长8小时');
    });
  });

  describe('calculateDailyLossRate', () => {
    it('should calculate loss rate correctly', () => {
      const period = {
        id: '1',
        name: 'Morning',
        start_time: '2025-05-25 08:00:00',
        end_time: '2025-05-25 12:00:00',
        status: 'active',
        responsible_person: 'John',
        daily_loss_rate: 5,
        actual_loss: 10,
        planned_quantity: 100,
        notes: '',
        created_at: '',
        updated_at: ''
      };
      const result = service.calculateDailyLossRate(period);
      expect(result).toBe(10);
    });

    it('should return 0 when planned quantity is 0', () => {
      const period = {
        id: '1',
        name: 'Morning',
        start_time: '2025-05-25 08:00:00',
        end_time: '2025-05-25 12:00:00',
        status: 'active',
        responsible_person: 'John',
        daily_loss_rate: 5,
        actual_loss: 10,
        planned_quantity: 0,
        notes: '',
        created_at: '',
        updated_at: ''
      };
      const result = service.calculateDailyLossRate(period);
      expect(result).toBe(0);
    });
  });
});
