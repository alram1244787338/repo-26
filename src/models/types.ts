export interface Store {
  id: string;
  name: string;
  code: string;
  region: string;
  manager: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface DailyPlan {
  id: string;
  store_id: string;
  plan_date: string;
  status: string;
  responsible_person: string;
  oven_count: number;
  expected_output: number;
  actual_output: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface DoughBatch {
  id: string;
  batch_number: string;
  name: string;
  status: string;
  responsible_person: string;
  fermentation_time: number;
  mixing_time: string;
  temperature: number;
  weight: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface BakingBatch {
  id: string;
  batch_number: string;
  name: string;
  status: string;
  responsible_person: string;
  display_batch_id: string;
  oven_id: string;
  start_time: string;
  end_time: string;
  planned_quantity: number;
  actual_quantity: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface DisplayPeriod {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  status: string;
  responsible_person: string;
  daily_loss_rate: number;
  actual_loss: number;
  planned_quantity: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface SalesSurplus {
  id: string;
  product_name: string;
  batch_id: string;
  store_id: string;
  status: string;
  responsible_person: string;
  replenishment_needed: number;
  surplus_quantity: number;
  planned_quantity: number;
  actual_loss: number;
  sale_date: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface LossReason {
  id: string;
  reason_code: string;
  reason_name: string;
  category: string;
  severity: string;
  status: string;
  responsible_person: string;
  oven_batch_id: string;
  resolution: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ReplenishmentSuggestion {
  id: string;
  suggestion_code: string;
  product_name: string;
  store_id: string;
  status: string;
  responsible_person: string;
  suggested_quantity: number;
  current_stock: number;
  priority: string;
  fermentation_time_needed: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ProcessingRecord {
  id: string;
  record_number: string;
  operation_type: string;
  entity_type: string;
  entity_id: string;
  status: string;
  operator: string;
  display_batch_id: string;
  result: string;
  details: string;
  created_at: string;
  updated_at: string;
}

export interface AnomalyEvent {
  id: string;
  anomaly_code: string;
  anomaly_type: string;
  severity: string;
  status: string;
  responsible_person: string;
  store_id: string;
  daily_loss_amount: number;
  affected_batch_id: string;
  time_window_start: string;
  time_window_end: string;
  risk_level: string;
  resolution: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface OperationHistory {
  id: string;
  entity_type: string;
  entity_id: string;
  operation: string;
  operator: string;
  previous_status: string;
  new_status: string;
  details: string;
  created_at: string;
}
