import Joi from 'joi';

export const createStoreSchema = Joi.object({
  name: Joi.string().required().max(100),
  code: Joi.string().required().max(50),
  region: Joi.string().max(100),
  manager: Joi.string().max(100),
  status: Joi.string().valid('active', 'inactive').default('active')
});

export const updateStoreSchema = Joi.object({
  name: Joi.string().max(100),
  code: Joi.string().max(50),
  region: Joi.string().max(100),
  manager: Joi.string().max(100),
  status: Joi.string().valid('active', 'inactive')
}).min(1);

export const createDailyPlanSchema = Joi.object({
  store_id: Joi.string().required(),
  plan_date: Joi.string().required().pattern(/^\d{4}-\d{2}-\d{2}$/),
  status: Joi.string().valid('draft', 'submitted', 'approved', 'in_progress', 'completed', 'closed').default('draft'),
  responsible_person: Joi.string().max(100),
  oven_count: Joi.number().integer().min(0),
  expected_output: Joi.number().integer().min(0),
  actual_output: Joi.number().integer().min(0),
  notes: Joi.string().max(500)
});

export const updateDailyPlanSchema = Joi.object({
  store_id: Joi.string(),
  plan_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
  status: Joi.string().valid('draft', 'submitted', 'approved', 'in_progress', 'completed', 'closed'),
  responsible_person: Joi.string().max(100),
  oven_count: Joi.number().integer().min(0),
  expected_output: Joi.number().integer().min(0),
  actual_output: Joi.number().integer().min(0),
  notes: Joi.string().max(500)
}).min(1);

export const createDoughBatchSchema = Joi.object({
  batch_number: Joi.string().required().max(50),
  name: Joi.string().required().max(100),
  status: Joi.string().valid('pending', 'mixing', 'fermenting', 'ready', 'completed', 'cancelled').default('pending'),
  responsible_person: Joi.string().max(100),
  fermentation_time: Joi.number().integer().min(0),
  mixing_time: Joi.string().max(50),
  temperature: Joi.number().min(0),
  weight: Joi.number().min(0),
  notes: Joi.string().max(500)
});

export const updateDoughBatchSchema = Joi.object({
  batch_number: Joi.string().max(50),
  name: Joi.string().max(100),
  status: Joi.string().valid('pending', 'mixing', 'fermenting', 'ready', 'completed', 'cancelled'),
  responsible_person: Joi.string().max(100),
  fermentation_time: Joi.number().integer().min(0),
  mixing_time: Joi.string().max(50),
  temperature: Joi.number().min(0),
  weight: Joi.number().min(0),
  notes: Joi.string().max(500)
}).min(1);

export const createBakingBatchSchema = Joi.object({
  batch_number: Joi.string().required().max(50),
  name: Joi.string().required().max(100),
  status: Joi.string().valid('pending', 'scheduled', 'in_progress', 'completed', 'cancelled').default('pending'),
  responsible_person: Joi.string().max(100),
  display_batch_id: Joi.string().allow(''),
  oven_id: Joi.string().required(),
  start_time: Joi.string().required(),
  end_time: Joi.string().required(),
  planned_quantity: Joi.number().integer().min(0),
  actual_quantity: Joi.number().integer().min(0),
  notes: Joi.string().max(500)
});

export const updateBakingBatchSchema = Joi.object({
  batch_number: Joi.string().max(50),
  name: Joi.string().max(100),
  status: Joi.string().valid('pending', 'scheduled', 'in_progress', 'completed', 'cancelled'),
  responsible_person: Joi.string().max(100),
  display_batch_id: Joi.string().allow(''),
  oven_id: Joi.string(),
  start_time: Joi.string(),
  end_time: Joi.string(),
  planned_quantity: Joi.number().integer().min(0),
  actual_quantity: Joi.number().integer().min(0),
  notes: Joi.string().max(500)
}).min(1);

export const batchImportBakingBatchSchema = Joi.object({
  batches: Joi.array().items(Joi.object({
    batch_number: Joi.string().required(),
    name: Joi.string().required(),
    oven_id: Joi.string().required(),
    start_time: Joi.string().required(),
    end_time: Joi.string().required(),
    planned_quantity: Joi.number().integer().min(0),
    responsible_person: Joi.string().allow('')
  })).min(1).required()
});

export const createDisplayPeriodSchema = Joi.object({
  name: Joi.string().required().max(100),
  start_time: Joi.string().required(),
  end_time: Joi.string().required(),
  status: Joi.string().valid('active', 'inactive', 'closed').default('active'),
  responsible_person: Joi.string().max(100),
  daily_loss_rate: Joi.number().min(0),
  actual_loss: Joi.number().integer().min(0),
  planned_quantity: Joi.number().integer().min(0),
  notes: Joi.string().max(500)
});

export const updateDisplayPeriodSchema = Joi.object({
  name: Joi.string().max(100),
  start_time: Joi.string(),
  end_time: Joi.string(),
  status: Joi.string().valid('active', 'inactive', 'closed'),
  responsible_person: Joi.string().max(100),
  daily_loss_rate: Joi.number().min(0),
  actual_loss: Joi.number().integer().min(0),
  planned_quantity: Joi.number().integer().min(0),
  notes: Joi.string().max(500)
}).min(1);

export const createSalesSurplusSchema = Joi.object({
  product_name: Joi.string().required().max(100),
  batch_id: Joi.string().allow(''),
  store_id: Joi.string().required(),
  status: Joi.string().valid('normal', 'low_stock', 'excess', 'stockout').default('normal'),
  responsible_person: Joi.string().max(100),
  replenishment_needed: Joi.number().integer().min(0).default(0),
  surplus_quantity: Joi.number().integer().min(0),
  sale_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
  notes: Joi.string().max(500)
});

export const updateSalesSurplusSchema = Joi.object({
  product_name: Joi.string().max(100),
  batch_id: Joi.string().allow(''),
  store_id: Joi.string(),
  status: Joi.string().valid('normal', 'low_stock', 'excess', 'stockout'),
  responsible_person: Joi.string().max(100),
  replenishment_needed: Joi.number().integer().min(0),
  surplus_quantity: Joi.number().integer().min(0),
  sale_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
  notes: Joi.string().max(500)
}).min(1);

export const createLossReasonSchema = Joi.object({
  reason_code: Joi.string().required().max(50),
  reason_name: Joi.string().required().max(100),
  category: Joi.string().valid('production', 'storage', 'display', 'sales', 'other').default('other'),
  severity: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium'),
  status: Joi.string().valid('active', 'inactive').default('active'),
  responsible_person: Joi.string().max(100),
  oven_batch_id: Joi.string().allow(''),
  resolution: Joi.string().max(200),
  notes: Joi.string().max(500)
});

export const createReplenishmentSuggestionSchema = Joi.object({
  suggestion_code: Joi.string().required().max(50),
  product_name: Joi.string().required().max(100),
  store_id: Joi.string().allow(''),
  status: Joi.string().valid('pending', 'approved', 'rejected', 'completed').default('pending'),
  responsible_person: Joi.string().max(100),
  suggested_quantity: Joi.number().integer().min(0),
  current_stock: Joi.number().integer().min(0),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal'),
  fermentation_time_needed: Joi.number().integer().min(0),
  notes: Joi.string().max(500)
});

export const createAnomalyEventSchema = Joi.object({
  anomaly_code: Joi.string().required().max(50),
  anomaly_type: Joi.string().required().valid('stockout', 'delay', 'excess_loss', 'resource_conflict', 'quality_issue'),
  severity: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium'),
  status: Joi.string().valid('open', 'investigating', 'resolved', 'closed').default('open'),
  responsible_person: Joi.string().max(100),
  store_id: Joi.string().allow(''),
  daily_loss_amount: Joi.number().integer().min(0),
  affected_batch_id: Joi.string().allow(''),
  time_window_start: Joi.string().allow(''),
  time_window_end: Joi.string().allow(''),
  risk_level: Joi.string().valid('info', 'warning', 'danger', 'critical'),
  resolution: Joi.string().max(200),
  notes: Joi.string().max(500)
});

export const queryFiltersSchema = Joi.object({
  store_id: Joi.string(),
  status: Joi.string(),
  plan_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
  anomaly_type: Joi.string(),
  severity: Joi.string(),
  start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/),
  end_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/)
});

export const stockoutDetectionSchema = Joi.object({
  store_id: Joi.string().required(),
  threshold_minutes: Joi.number().integer().min(1).default(30),
  time_window_start: Joi.string().required(),
  time_window_end: Joi.string().required(),
  expected_demand: Joi.number().integer().min(0).required()
});

export const recalculateStatsSchema = Joi.object({
  entity_type: Joi.string().required().valid('daily_plan', 'dough_batch', 'baking_batch', 'display_period', 'sales_surplus'),
  entity_ids: Joi.array().items(Joi.string()).min(1)
});