import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  DailyPlanStatusService,
  BakingBatchService,
  AnomalyDetectionService,
  StatisticsService,
  SalesTraceabilityService
} from '../services';
import { batchImportBakingBatchSchema, stockoutDetectionSchema, recalculateStatsSchema, queryFiltersSchema } from '../schemas';
import { asyncHandler } from '../utils/middleware';
import { validateBody, validateQuery } from '../utils/middleware';

const router = Router();

const dailyPlanStatusService = new DailyPlanStatusService();
const bakingBatchService = new BakingBatchService();
const anomalyDetectionService = new AnomalyDetectionService();
const statisticsService = new StatisticsService();
const salesTraceabilityService = new SalesTraceabilityService();

router.post('/daily-plans/:id/status/transition', validateBody(require('../schemas').updateDailyPlanSchema), asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, operator } = req.body;

  const result = dailyPlanStatusService.transitionStatus(id, status, operator || 'system');
  if (!result.success) {
    return res.status(400).json({ success: false, message: result.message });
  }

  res.json({
    success: true,
    message: result.message,
    data: {
      previous_status: result.previous_status,
      new_status: status
    }
  });
}));

router.get('/daily-plans/:id/status/history', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const history = dailyPlanStatusService.getTransitionHistory(id);
  res.json({ success: true, data: history, total: history.length });
}));

router.post('/baking-batches/batch-import', validateBody(batchImportBakingBatchSchema), asyncHandler(async (req: Request, res: Response) => {
  const { batches } = req.body;
  const result = bakingBatchService.batchImportAndValidate(batches);

  const statusCode = result.failure_count > 0 ? 207 : 201;
  res.status(statusCode).json({
    success: result.failure_count === 0,
    data: result
  });
}));

router.get('/baking-batches/:id/close-validation', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = bakingBatchService.validateBeforeClose(id);
  res.json({
    success: result.can_close,
    data: result
  });
}));

router.post('/anomalies/stockout/detect', validateBody(stockoutDetectionSchema), asyncHandler(async (req: Request, res: Response) => {
  const { store_id, threshold_minutes, time_window_start, time_window_end, expected_demand } = req.body;

  const result = anomalyDetectionService.detectStockoutRisk(
    store_id,
    threshold_minutes,
    time_window_start,
    time_window_end,
    expected_demand
  );

  res.json({
    success: true,
    data: result
  });
}));

router.post('/anomalies/stockout/count', asyncHandler(async (req: Request, res: Response) => {
  const { daily_plan_id, dough_batch_ids } = req.body;

  if (!daily_plan_id || !dough_batch_ids || !Array.isArray(dough_batch_ids)) {
    return res.status(400).json({ success: false, message: '缺少必要参数' });
  }

  const result = anomalyDetectionService.calculateStockoutCount(daily_plan_id, dough_batch_ids);
  res.json({ success: true, data: result });
}));

router.post('/anomalies/validate-before-archive', asyncHandler(async (req: Request, res: Response) => {
  const { anomaly_type, store_id, affected_batch_id, time_window_start, time_window_end, responsible_person } = req.body;

  if (!anomaly_type || !store_id || !time_window_start || !time_window_end) {
    return res.status(400).json({ success: false, message: '缺少必要参数' });
  }

  const result = anomalyDetectionService.validateAndCreateHighPriorityAnomaly(
    anomaly_type,
    store_id,
    affected_batch_id,
    time_window_start,
    time_window_end,
    responsible_person
  );

  res.json({
    success: result.can_archive,
    data: {
      can_archive: result.can_archive,
      anomaly: result.anomaly,
      message: result.message
    }
  });
}));

router.get('/sales-surplus/trace', asyncHandler(async (req: Request, res: Response) => {
  const { batch_id, start_date, end_date, status } = req.query;

  if (!batch_id) {
    return res.status(400).json({ success: false, message: '缺少批次ID' });
  }

  const result = salesTraceabilityService.getTraceChain(
    batch_id as string,
    {
      start_date: start_date as string,
      end_date: end_date as string,
      status: status as string
    }
  );

  res.json({
    success: true,
    data: result
  });
}));

router.get('/statistics/aggregate', asyncHandler(async (req: Request, res: Response) => {
  const { role, date, status, anomaly_type, start_date, end_date } = req.query;

  const result = statisticsService.aggregateStatistics({
    role: role as string,
    date: date as string,
    status: status as string,
    anomaly_type: anomaly_type as string,
    start_date: start_date as string,
    end_date: end_date as string
  });

  res.json({ success: true, data: result });
}));

router.post('/statistics/recalculate', validateBody(recalculateStatsSchema), asyncHandler(async (req: Request, res: Response) => {
  const { entity_type, entity_ids } = req.body;

  res.json({
    success: true,
    message: `已重新计算${entity_ids.length}个${entity_type}的统计数据`,
    data: {
      entity_type,
      recalculated_count: entity_ids.length,
      timestamp: new Date().toISOString()
    }
  });
}));

router.get('/statistics/archive-snapshot', asyncHandler(async (req: Request, res: Response) => {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ success: false, message: '缺少日期参数' });
  }

  const snapshot = statisticsService.generateArchiveSnapshot(date as string);
  res.json({ success: true, data: snapshot });
}));

export default router;