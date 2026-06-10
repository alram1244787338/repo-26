import { Router } from 'express';
import {
  storeController,
  dailyPlanController,
  doughBatchController,
  bakingBatchController,
  displayPeriodController,
  salesSurplusController,
  lossReasonController,
  replenishmentController,
  processingRecordController,
  anomalyController
} from '../controllers';
import { asyncHandler } from '../utils/middleware';

const router = Router();

router.get('/stores', asyncHandler(storeController.getAll));
router.get('/stores/:id', asyncHandler(storeController.getById));
router.post('/stores', asyncHandler(storeController.create));
router.put('/stores/:id', asyncHandler(storeController.update));
router.delete('/stores/:id', asyncHandler(storeController.delete));

router.get('/daily-plans', asyncHandler(dailyPlanController.getAll));
router.get('/daily-plans/:id', asyncHandler(dailyPlanController.getById));
router.post('/daily-plans', asyncHandler(dailyPlanController.create));
router.put('/daily-plans/:id', asyncHandler(dailyPlanController.update));
router.get('/daily-plans/stats/summary', asyncHandler(dailyPlanController.getStatistics));

router.get('/dough-batches', asyncHandler(doughBatchController.getAll));
router.get('/dough-batches/:id', asyncHandler(doughBatchController.getById));
router.post('/dough-batches', asyncHandler(doughBatchController.create));
router.put('/dough-batches/:id', asyncHandler(doughBatchController.update));

router.get('/baking-batches', asyncHandler(bakingBatchController.getAll));
router.get('/baking-batches/:id', asyncHandler(bakingBatchController.getById));
router.post('/baking-batches', asyncHandler(bakingBatchController.create));
router.put('/baking-batches/:id', asyncHandler(bakingBatchController.update));
router.get('/baking-batches/conflicts/check', asyncHandler(bakingBatchController.checkConflicts));
router.get('/baking-batches/slots/available', asyncHandler(bakingBatchController.getAvailableSlots));

router.get('/display-periods', asyncHandler(displayPeriodController.getAll));
router.get('/display-periods/:id', asyncHandler(displayPeriodController.getById));
router.post('/display-periods', asyncHandler(displayPeriodController.create));
router.put('/display-periods/:id', asyncHandler(displayPeriodController.update));

router.get('/sales-surplus', asyncHandler(salesSurplusController.getAll));
router.get('/sales-surplus/:id', asyncHandler(salesSurplusController.getById));
router.post('/sales-surplus', asyncHandler(salesSurplusController.create));
router.put('/sales-surplus/:id', asyncHandler(salesSurplusController.update));

router.get('/loss-reasons', asyncHandler(lossReasonController.getAll));
router.get('/loss-reasons/:id', asyncHandler(lossReasonController.getById));
router.post('/loss-reasons', asyncHandler(lossReasonController.create));
router.put('/loss-reasons/:id', asyncHandler(lossReasonController.update));

router.get('/replenishments', asyncHandler(replenishmentController.getAll));
router.get('/replenishments/:id', asyncHandler(replenishmentController.getById));
router.post('/replenishments', asyncHandler(replenishmentController.create));
router.put('/replenishments/:id', asyncHandler(replenishmentController.update));

router.get('/processing-records', asyncHandler(processingRecordController.getAll));
router.get('/processing-records/:id', asyncHandler(processingRecordController.getById));
router.get('/processing-records/entity/:entity_type/:entity_id', asyncHandler(processingRecordController.getHistoryByEntity));

router.get('/anomalies', asyncHandler(anomalyController.getAll));
router.get('/anomalies/:id', asyncHandler(anomalyController.getById));
router.post('/anomalies', asyncHandler(anomalyController.create));
router.put('/anomalies/:id', asyncHandler(anomalyController.update));
router.post('/anomalies/:id/close', asyncHandler(anomalyController.close));
router.get('/anomalies/stats/summary', asyncHandler(anomalyController.getStatistics));

export default router;