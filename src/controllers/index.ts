import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  StoreRepository,
  DailyPlanRepository,
  DoughBatchRepository,
  BakingBatchRepository,
  DisplayPeriodRepository,
  SalesSurplusRepository,
  LossReasonRepository,
  ReplenishmentSuggestionRepository,
  ProcessingRecordRepository,
  AnomalyEventRepository
} from '../models';
import { generateCode } from '../utils/helpers';

const storeRepo = new StoreRepository();
const dailyPlanRepo = new DailyPlanRepository();
const doughBatchRepo = new DoughBatchRepository();
const bakingBatchRepo = new BakingBatchRepository();
const displayPeriodRepo = new DisplayPeriodRepository();
const salesSurplusRepo = new SalesSurplusRepository();
const lossReasonRepo = new LossReasonRepository();
const replenishmentRepo = new ReplenishmentSuggestionRepository();
const processingRecordRepo = new ProcessingRecordRepository();
const anomalyRepo = new AnomalyEventRepository();

export const storeController = {
  getAll: (req: Request, res: Response) => {
    const stores = storeRepo.findAll();
    res.json({ success: true, data: stores });
  },

  getById: (req: Request, res: Response) => {
    const store = storeRepo.findById(req.params.id);
    if (!store) {
      return res.status(404).json({ success: false, message: '门店不存在' });
    }
    res.json({ success: true, data: store });
  },

  create: (req: Request, res: Response) => {
    const store = storeRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: store });
  },

  update: (req: Request, res: Response) => {
    const store = storeRepo.update(req.params.id, req.body);
    if (!store) {
      return res.status(404).json({ success: false, message: '门店不存在' });
    }
    res.json({ success: true, data: store });
  },

  delete: (req: Request, res: Response) => {
    const deleted = storeRepo.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: '门店不存在' });
    }
    res.json({ success: true, message: '门店已删除' });
  }
};

export const dailyPlanController = {
  getAll: (req: Request, res: Response) => {
    const filters = {
      store_id: req.query.store_id as string,
      status: req.query.status as string,
      plan_date: req.query.plan_date as string
    };
    const plans = dailyPlanRepo.findAll(filters);
    res.json({ success: true, data: plans, total: plans.length });
  },

  getById: (req: Request, res: Response) => {
    const plan = dailyPlanRepo.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: '日计划不存在' });
    }
    res.json({ success: true, data: plan });
  },

  create: (req: Request, res: Response) => {
    const plan = dailyPlanRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: plan });
  },

  update: (req: Request, res: Response) => {
    const plan = dailyPlanRepo.update(req.params.id, req.body);
    if (!plan) {
      return res.status(404).json({ success: false, message: '日计划不存在' });
    }
    res.json({ success: true, data: plan });
  },

  getStatistics: (req: Request, res: Response) => {
    const stats = dailyPlanRepo.getStatistics();
    res.json({ success: true, data: stats });
  }
};

export const doughBatchController = {
  getAll: (req: Request, res: Response) => {
    const filters = { status: req.query.status as string };
    const batches = doughBatchRepo.findAll(filters);
    res.json({ success: true, data: batches, total: batches.length });
  },

  getById: (req: Request, res: Response) => {
    const batch = doughBatchRepo.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ success: false, message: '面团批次不存在' });
    }
    res.json({ success: true, data: batch });
  },

  create: (req: Request, res: Response) => {
    const batch = doughBatchRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: batch });
  },

  update: (req: Request, res: Response) => {
    const batch = doughBatchRepo.update(req.params.id, req.body);
    if (!batch) {
      return res.status(404).json({ success: false, message: '面团批次不存在' });
    }
    res.json({ success: true, data: batch });
  }
};

export const bakingBatchController = {
  getAll: (req: Request, res: Response) => {
    const filters = {
      status: req.query.status as string,
      oven_id: req.query.oven_id as string
    };
    const batches = bakingBatchRepo.findAll(filters);
    res.json({ success: true, data: batches, total: batches.length });
  },

  getById: (req: Request, res: Response) => {
    const batch = bakingBatchRepo.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ success: false, message: '烘焙炉次不存在' });
    }
    res.json({ success: true, data: batch });
  },

  create: (req: Request, res: Response) => {
    const batch = bakingBatchRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: batch });
  },

  update: (req: Request, res: Response) => {
    const batch = bakingBatchRepo.update(req.params.id, req.body);
    if (!batch) {
      return res.status(404).json({ success: false, message: '烘焙炉次不存在' });
    }
    res.json({ success: true, data: batch });
  },

  checkConflicts: (req: Request, res: Response) => {
    const { oven_id, start_time, end_time, exclude_id } = req.query;
    if (!oven_id || !start_time || !end_time) {
      return res.status(400).json({ success: false, message: '缺少必要参数' });
    }
    const conflicts = bakingBatchRepo.checkResourceConflict(
      oven_id as string,
      start_time as string,
      end_time as string,
      exclude_id as string
    );
    res.json({
      success: true,
      data: {
        has_conflict: conflicts.length > 0,
        conflicting_batches: conflicts
      }
    });
  },

  getAvailableSlots: (req: Request, res: Response) => {
    const { oven_id, date } = req.query;
    if (!oven_id || !date) {
      return res.status(400).json({ success: false, message: '缺少必要参数' });
    }
    const slots = bakingBatchRepo.getAvailableSlots(oven_id as string, date as string);
    res.json({ success: true, data: slots });
  }
};

export const displayPeriodController = {
  getAll: (req: Request, res: Response) => {
    const filters = { status: req.query.status as string };
    const periods = displayPeriodRepo.findAll(filters);
    res.json({ success: true, data: periods, total: periods.length });
  },

  getById: (req: Request, res: Response) => {
    const period = displayPeriodRepo.findById(req.params.id);
    if (!period) {
      return res.status(404).json({ success: false, message: '陈列时段不存在' });
    }
    res.json({ success: true, data: period });
  },

  create: (req: Request, res: Response) => {
    const period = displayPeriodRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: period });
  },

  update: (req: Request, res: Response) => {
    const period = displayPeriodRepo.update(req.params.id, req.body);
    if (!period) {
      return res.status(404).json({ success: false, message: '陈列时段不存在' });
    }
    res.json({ success: true, data: period });
  }
};

export const salesSurplusController = {
  getAll: (req: Request, res: Response) => {
    const filters = {
      store_id: req.query.store_id as string,
      status: req.query.status as string,
      sale_date: req.query.sale_date as string
    };
    const records = salesSurplusRepo.findAll(filters);
    res.json({ success: true, data: records, total: records.length });
  },

  getById: (req: Request, res: Response) => {
    const record = salesSurplusRepo.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: '销售余量不存在' });
    }
    res.json({ success: true, data: record });
  },

  create: (req: Request, res: Response) => {
    const record = salesSurplusRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: record });
  },

  update: (req: Request, res: Response) => {
    const record = salesSurplusRepo.update(req.params.id, req.body);
    if (!record) {
      return res.status(404).json({ success: false, message: '销售余量不存在' });
    }
    res.json({ success: true, data: record });
  }
};

export const lossReasonController = {
  getAll: (req: Request, res: Response) => {
    const filters = {
      status: req.query.status as string,
      category: req.query.category as string
    };
    const reasons = lossReasonRepo.findAll(filters);
    res.json({ success: true, data: reasons, total: reasons.length });
  },

  getById: (req: Request, res: Response) => {
    const reason = lossReasonRepo.findById(req.params.id);
    if (!reason) {
      return res.status(404).json({ success: false, message: '损耗原因不存在' });
    }
    res.json({ success: true, data: reason });
  },

  create: (req: Request, res: Response) => {
    const reason = lossReasonRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: reason });
  },

  update: (req: Request, res: Response) => {
    const reason = lossReasonRepo.update(req.params.id, req.body);
    if (!reason) {
      return res.status(404).json({ success: false, message: '损耗原因不存在' });
    }
    res.json({ success: true, data: reason });
  }
};

export const replenishmentController = {
  getAll: (req: Request, res: Response) => {
    const filters = {
      status: req.query.status as string,
      store_id: req.query.store_id as string,
      priority: req.query.priority as string
    };
    const suggestions = replenishmentRepo.findAll(filters);
    res.json({ success: true, data: suggestions, total: suggestions.length });
  },

  getById: (req: Request, res: Response) => {
    const suggestion = replenishmentRepo.findById(req.params.id);
    if (!suggestion) {
      return res.status(404).json({ success: false, message: '补货建议不存在' });
    }
    res.json({ success: true, data: suggestion });
  },

  create: (req: Request, res: Response) => {
    const suggestion = replenishmentRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: suggestion });
  },

  update: (req: Request, res: Response) => {
    const suggestion = replenishmentRepo.update(req.params.id, req.body);
    if (!suggestion) {
      return res.status(404).json({ success: false, message: '补货建议不存在' });
    }
    res.json({ success: true, data: suggestion });
  }
};

export const processingRecordController = {
  getAll: (req: Request, res: Response) => {
    const filters = {
      entity_type: req.query.entity_type as string,
      entity_id: req.query.entity_id as string,
      operation_type: req.query.operation_type as string
    };
    const records = processingRecordRepo.findAll(filters);
    res.json({ success: true, data: records, total: records.length });
  },

  getById: (req: Request, res: Response) => {
    const record = processingRecordRepo.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: '处理记录不存在' });
    }
    res.json({ success: true, data: record });
  },

  getHistoryByEntity: (req: Request, res: Response) => {
    const { entity_type, entity_id } = req.params;
    const records = processingRecordRepo.getHistoryByEntity(entity_type, entity_id);
    res.json({ success: true, data: records, total: records.length });
  }
};

export const anomalyController = {
  getAll: (req: Request, res: Response) => {
    const filters = {
      status: req.query.status as string,
      severity: req.query.severity as string,
      anomaly_type: req.query.anomaly_type as string,
      store_id: req.query.store_id as string
    };
    const events = anomalyRepo.findAll(filters);
    res.json({ success: true, data: events, total: events.length });
  },

  getById: (req: Request, res: Response) => {
    const event = anomalyRepo.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: '异常事件不存在' });
    }
    res.json({ success: true, data: event });
  },

  create: (req: Request, res: Response) => {
    const event = anomalyRepo.create({
      id: uuidv4(),
      ...req.body
    });
    res.status(201).json({ success: true, data: event });
  },

  update: (req: Request, res: Response) => {
    const event = anomalyRepo.update(req.params.id, req.body);
    if (!event) {
      return res.status(404).json({ success: false, message: '异常事件不存在' });
    }
    res.json({ success: true, data: event });
  },

  close: (req: Request, res: Response) => {
    const event = anomalyRepo.update(req.params.id, {
      status: 'closed',
      resolution: req.body.resolution || ''
    });
    if (!event) {
      return res.status(404).json({ success: false, message: '异常事件不存在' });
    }
    res.json({ success: true, data: event, message: '异常事件已关闭' });
  },

  getStatistics: (req: Request, res: Response) => {
    const stats = anomalyRepo.getStatistics();
    res.json({ success: true, data: stats });
  }
};