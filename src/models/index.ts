import { execQuery, getOne, runQuery } from '../database';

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

export class StoreRepository {
  findAll(): Store[] {
    return execQuery<Store>('SELECT * FROM stores ORDER BY created_at DESC');
  }

  findById(id: string): Store | undefined {
    return getOne<Store>('SELECT * FROM stores WHERE id = ?', [id]);
  }

  create(store: Omit<Store, 'created_at' | 'updated_at'>): Store {
    runQuery(
      `INSERT INTO stores (id, name, code, region, manager, status) VALUES (?, ?, ?, ?, ?, ?)`,
      [store.id, store.name, store.code, store.region, store.manager, store.status]
    );
    return this.findById(store.id)!;
  }

  update(id: string, data: Partial<Store>): Store | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE stores SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  delete(id: string): boolean {
    runQuery('DELETE FROM stores WHERE id = ?', [id]);
    return true;
  }
}

export class DailyPlanRepository {
  findAll(filters?: { store_id?: string; status?: string; plan_date?: string }): DailyPlan[] {
    let query = 'SELECT * FROM daily_plans WHERE 1=1';
    const params: any[] = [];

    if (filters?.store_id) {
      query += ' AND store_id = ?';
      params.push(filters.store_id);
    }
    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.plan_date) {
      query += ' AND plan_date = ?';
      params.push(filters.plan_date);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<DailyPlan>(query, params);
  }

  findById(id: string): DailyPlan | undefined {
    return getOne<DailyPlan>('SELECT * FROM daily_plans WHERE id = ?', [id]);
  }

  create(plan: Omit<DailyPlan, 'created_at' | 'updated_at'>): DailyPlan {
    runQuery(
      `INSERT INTO daily_plans (id, store_id, plan_date, status, responsible_person, oven_count, expected_output, actual_output, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [plan.id, plan.store_id, plan.plan_date, plan.status, plan.responsible_person, plan.oven_count, plan.expected_output, plan.actual_output, plan.notes]
    );
    return this.findById(plan.id)!;
  }

  update(id: string, data: Partial<DailyPlan>): DailyPlan | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE daily_plans SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  updateStatus(id: string, status: string): DailyPlan | undefined {
    runQuery(`UPDATE daily_plans SET status = ?, updated_at = datetime('now') WHERE id = ?`, [status, id]);
    return this.findById(id);
  }

  getStatistics(): { total: number; by_status: Record<string, number> } {
    const total = getOne<{ count: number }>('SELECT COUNT(*) as count FROM daily_plans')?.count || 0;
    const rows = execQuery<{ status: string; count: number }>('SELECT status, COUNT(*) as count FROM daily_plans GROUP BY status');
    const by_status: Record<string, number> = {};
    rows.forEach(r => { by_status[r.status] = r.count; });
    return { total, by_status };
  }
}

export class DoughBatchRepository {
  findAll(filters?: { status?: string }): DoughBatch[] {
    let query = 'SELECT * FROM dough_batches WHERE 1=1';
    const params: any[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<DoughBatch>(query, params);
  }

  findById(id: string): DoughBatch | undefined {
    return getOne<DoughBatch>('SELECT * FROM dough_batches WHERE id = ?', [id]);
  }

  create(batch: Omit<DoughBatch, 'created_at' | 'updated_at'>): DoughBatch {
    runQuery(
      `INSERT INTO dough_batches (id, batch_number, name, status, responsible_person, fermentation_time, mixing_time, temperature, weight, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [batch.id, batch.batch_number, batch.name, batch.status, batch.responsible_person, batch.fermentation_time, batch.mixing_time, batch.temperature, batch.weight, batch.notes]
    );
    return this.findById(batch.id)!;
  }

  update(id: string, data: Partial<DoughBatch>): DoughBatch | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE dough_batches SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  updateStatus(id: string, status: string): DoughBatch | undefined {
    runQuery(`UPDATE dough_batches SET status = ?, updated_at = datetime('now') WHERE id = ?`, [status, id]);
    return this.findById(id);
  }

  findByBatchNumber(batchNumber: string): DoughBatch | undefined {
    return getOne<DoughBatch>('SELECT * FROM dough_batches WHERE batch_number = ?', [batchNumber]);
  }

  delete(id: string): boolean {
    const batch = this.findById(id);
    if (!batch) return false;
    runQuery('DELETE FROM dough_batches WHERE id = ?', [id]);
    return true;
  }

  findByStatus(status: string): DoughBatch[] {
    return this.findAll({ status });
  }
}

export class BakingBatchRepository {
  findAll(filters?: { status?: string; oven_id?: string }): BakingBatch[] {
    let query = 'SELECT * FROM baking_batches WHERE 1=1';
    const params: any[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.oven_id) {
      query += ' AND oven_id = ?';
      params.push(filters.oven_id);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<BakingBatch>(query, params);
  }

  findById(id: string): BakingBatch | undefined {
    return getOne<BakingBatch>('SELECT * FROM baking_batches WHERE id = ?', [id]);
  }

  create(batch: Omit<BakingBatch, 'created_at' | 'updated_at'>): BakingBatch {
    runQuery(
      `INSERT INTO baking_batches (id, batch_number, name, status, responsible_person, display_batch_id, oven_id, start_time, end_time, planned_quantity, actual_quantity, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [batch.id, batch.batch_number, batch.name, batch.status, batch.responsible_person, batch.display_batch_id, batch.oven_id, batch.start_time, batch.end_time, batch.planned_quantity, batch.actual_quantity, batch.notes]
    );
    return this.findById(batch.id)!;
  }

  update(id: string, data: Partial<BakingBatch>): BakingBatch | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE baking_batches SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  checkResourceConflict(ovenId: string, startTime: string, endTime: string, excludeId?: string): BakingBatch[] {
    let query = `
      SELECT * FROM baking_batches
      WHERE oven_id = ?
      AND status NOT IN ('cancelled', 'completed')
      AND ((start_time <= ? AND end_time >= ?) OR (start_time <= ? AND end_time >= ?) OR (start_time >= ? AND end_time <= ?))
    `;
    const params: any[] = [ovenId, startTime, startTime, endTime, endTime, startTime, endTime];

    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }

    return execQuery<BakingBatch>(query, params);
  }

  getAvailableSlots(ovenId: string, date: string): { start: string; end: string; available: boolean }[] {
    const slots: { start: string; end: string; available: boolean }[] = [];
    const morningSlots = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00'];

    for (let i = 0; i < morningSlots.length; i++) {
      const start = `${date} ${morningSlots[i]}:00`;
      const endHour = parseInt(morningSlots[i].split(':')[0]) + 2;
      const end = `${date} ${endHour.toString().padStart(2, '0')}:00:00`;

      const conflicts = this.checkResourceConflict(ovenId, start, end);
      slots.push({ start, end, available: conflicts.length === 0 });
    }

    return slots;
  }
}

export class DisplayPeriodRepository {
  findAll(filters?: { status?: string }): DisplayPeriod[] {
    let query = 'SELECT * FROM display_periods WHERE 1=1';
    const params: any[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    query += ' ORDER BY start_time DESC';
    return execQuery<DisplayPeriod>(query, params);
  }

  findById(id: string): DisplayPeriod | undefined {
    return getOne<DisplayPeriod>('SELECT * FROM display_periods WHERE id = ?', [id]);
  }

  create(period: Omit<DisplayPeriod, 'created_at' | 'updated_at'>): DisplayPeriod {
    runQuery(
      `INSERT INTO display_periods (id, name, start_time, end_time, status, responsible_person, daily_loss_rate, actual_loss, planned_quantity, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [period.id, period.name, period.start_time, period.end_time, period.status, period.responsible_person, period.daily_loss_rate, period.actual_loss, period.planned_quantity, period.notes]
    );
    return this.findById(period.id)!;
  }

  update(id: string, data: Partial<DisplayPeriod>): DisplayPeriod | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE display_periods SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  delete(id: string): boolean {
    const period = this.findById(id);
    if (!period) return false;
    runQuery('DELETE FROM display_periods WHERE id = ?', [id]);
    return true;
  }

  findByStatus(status: string): DisplayPeriod[] {
    return this.findAll({ status });
  }
}

export class SalesSurplusRepository {
  findAll(filters?: { store_id?: string; status?: string; sale_date?: string }): SalesSurplus[] {
    let query = 'SELECT * FROM sales_surplus WHERE 1=1';
    const params: any[] = [];

    if (filters?.store_id) {
      query += ' AND store_id = ?';
      params.push(filters.store_id);
    }
    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.sale_date) {
      query += ' AND sale_date = ?';
      params.push(filters.sale_date);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<SalesSurplus>(query, params);
  }

  findById(id: string): SalesSurplus | undefined {
    return getOne<SalesSurplus>('SELECT * FROM sales_surplus WHERE id = ?', [id]);
  }

  create(surplus: Omit<SalesSurplus, 'created_at' | 'updated_at'>): SalesSurplus {
    runQuery(
      `INSERT INTO sales_surplus (id, product_name, batch_id, store_id, status, responsible_person, replenishment_needed, surplus_quantity, sale_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [surplus.id, surplus.product_name, surplus.batch_id, surplus.store_id, surplus.status, surplus.responsible_person, surplus.replenishment_needed, surplus.surplus_quantity, surplus.sale_date, surplus.notes]
    );
    return this.findById(surplus.id)!;
  }

  update(id: string, data: Partial<SalesSurplus>): SalesSurplus | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE sales_surplus SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  getTraceChain(batchId: string): any[] {
    return execQuery<any>(`
      SELECT ss.*, dp.plan_date, dp.status as plan_status, bb.batch_number, bb.name as batch_name
      FROM sales_surplus ss
      LEFT JOIN daily_plans dp ON ss.store_id = dp.store_id
      LEFT JOIN baking_batches bb ON ss.batch_id = bb.id
      WHERE ss.batch_id = ? OR ss.id = ?
      ORDER BY ss.created_at DESC
    `, [batchId, batchId]);
  }
}

export class LossReasonRepository {
  findAll(filters?: { status?: string; category?: string }): LossReason[] {
    let query = 'SELECT * FROM loss_reasons WHERE 1=1';
    const params: any[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<LossReason>(query, params);
  }

  findById(id: string): LossReason | undefined {
    return getOne<LossReason>('SELECT * FROM loss_reasons WHERE id = ?', [id]);
  }

  create(reason: Omit<LossReason, 'created_at' | 'updated_at'>): LossReason {
    runQuery(
      `INSERT INTO loss_reasons (id, reason_code, reason_name, category, severity, status, responsible_person, oven_batch_id, resolution, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reason.id, reason.reason_code, reason.reason_name, reason.category, reason.severity, reason.status, reason.responsible_person, reason.oven_batch_id, reason.resolution, reason.notes]
    );
    return this.findById(reason.id)!;
  }

  update(id: string, data: Partial<LossReason>): LossReason | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE loss_reasons SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  delete(id: string): boolean {
    const reason = this.findById(id);
    if (!reason) return false;
    runQuery('DELETE FROM loss_reasons WHERE id = ?', [id]);
    return true;
  }
}

export class ReplenishmentSuggestionRepository {
  findAll(filters?: { status?: string; store_id?: string; priority?: string }): ReplenishmentSuggestion[] {
    let query = 'SELECT * FROM replenishment_suggestions WHERE 1=1';
    const params: any[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.store_id) {
      query += ' AND store_id = ?';
      params.push(filters.store_id);
    }
    if (filters?.priority) {
      query += ' AND priority = ?';
      params.push(filters.priority);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<ReplenishmentSuggestion>(query, params);
  }

  findById(id: string): ReplenishmentSuggestion | undefined {
    return getOne<ReplenishmentSuggestion>('SELECT * FROM replenishment_suggestions WHERE id = ?', [id]);
  }

  create(suggestion: Omit<ReplenishmentSuggestion, 'created_at' | 'updated_at'>): ReplenishmentSuggestion {
    runQuery(
      `INSERT INTO replenishment_suggestions (id, suggestion_code, product_name, store_id, status, responsible_person, suggested_quantity, current_stock, priority, fermentation_time_needed, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [suggestion.id, suggestion.suggestion_code, suggestion.product_name, suggestion.store_id, suggestion.status, suggestion.responsible_person, suggestion.suggested_quantity, suggestion.current_stock, suggestion.priority, suggestion.fermentation_time_needed, suggestion.notes]
    );
    return this.findById(suggestion.id)!;
  }

  update(id: string, data: Partial<ReplenishmentSuggestion>): ReplenishmentSuggestion | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE replenishment_suggestions SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  delete(id: string): boolean {
    const suggestion = this.findById(id);
    if (!suggestion) return false;
    runQuery('DELETE FROM replenishment_suggestions WHERE id = ?', [id]);
    return true;
  }
}

export class ProcessingRecordRepository {
  findAll(filters?: { entity_type?: string; entity_id?: string; operation_type?: string }): ProcessingRecord[] {
    let query = 'SELECT * FROM processing_records WHERE 1=1';
    const params: any[] = [];

    if (filters?.entity_type) {
      query += ' AND entity_type = ?';
      params.push(filters.entity_type);
    }
    if (filters?.entity_id) {
      query += ' AND entity_id = ?';
      params.push(filters.entity_id);
    }
    if (filters?.operation_type) {
      query += ' AND operation_type = ?';
      params.push(filters.operation_type);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<ProcessingRecord>(query, params);
  }

  findById(id: string): ProcessingRecord | undefined {
    return getOne<ProcessingRecord>('SELECT * FROM processing_records WHERE id = ?', [id]);
  }

  create(record: Omit<ProcessingRecord, 'created_at' | 'updated_at'>): ProcessingRecord {
    runQuery(
      `INSERT INTO processing_records (id, record_number, operation_type, entity_type, entity_id, status, operator, display_batch_id, result, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [record.id, record.record_number, record.operation_type, record.entity_type, record.entity_id, record.status, record.operator, record.display_batch_id, record.result, record.details]
    );
    return this.findById(record.id)!;
  }

  getHistoryByEntity(entityType: string, entityId: string): ProcessingRecord[] {
    return execQuery<ProcessingRecord>(
      `SELECT * FROM processing_records WHERE entity_type = ? AND entity_id = ? ORDER BY created_at DESC`,
      [entityType, entityId]
    );
  }
}

export class AnomalyEventRepository {
  findAll(filters?: { status?: string; severity?: string; anomaly_type?: string; store_id?: string }): AnomalyEvent[] {
    let query = 'SELECT * FROM anomaly_events WHERE 1=1';
    const params: any[] = [];

    if (filters?.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.severity) {
      query += ' AND severity = ?';
      params.push(filters.severity);
    }
    if (filters?.anomaly_type) {
      query += ' AND anomaly_type = ?';
      params.push(filters.anomaly_type);
    }
    if (filters?.store_id) {
      query += ' AND store_id = ?';
      params.push(filters.store_id);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<AnomalyEvent>(query, params);
  }

  findById(id: string): AnomalyEvent | undefined {
    return getOne<AnomalyEvent>('SELECT * FROM anomaly_events WHERE id = ?', [id]);
  }

  create(event: Omit<AnomalyEvent, 'created_at' | 'updated_at'>): AnomalyEvent {
    runQuery(
      `INSERT INTO anomaly_events (id, anomaly_code, anomaly_type, severity, status, responsible_person, store_id, daily_loss_amount, affected_batch_id, time_window_start, time_window_end, risk_level, resolution, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [event.id, event.anomaly_code, event.anomaly_type, event.severity, event.status, event.responsible_person, event.store_id, event.daily_loss_amount, event.affected_batch_id, event.time_window_start, event.time_window_end, event.risk_level, event.resolution, event.notes]
    );
    return this.findById(event.id)!;
  }

  update(id: string, data: Partial<AnomalyEvent>): AnomalyEvent | undefined {
    const fields = Object.keys(data).filter(k => k !== 'id' && k !== 'created_at');
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => (data as any)[f]);
    runQuery(`UPDATE anomaly_events SET ${setClause}, updated_at = datetime('now') WHERE id = ?`, [...values, id]);
    return this.findById(id);
  }

  getHighPriorityOpen(): AnomalyEvent[] {
    return execQuery<AnomalyEvent>(
      `SELECT * FROM anomaly_events WHERE severity = 'high' AND status = 'open' ORDER BY created_at DESC`
    );
  }

  getStatistics(): { total: number; open: number; resolved: number; by_type: Record<string, number> } {
    const stats = getOne<{ total: number; open_count: number; resolved_count: number }>(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_count,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_count
      FROM anomaly_events
    `) || { total: 0, open_count: 0, resolved_count: 0 };

    const byType = execQuery<{ anomaly_type: string; count: number }>('SELECT anomaly_type, COUNT(*) as count FROM anomaly_events GROUP BY anomaly_type');
    const by_type: Record<string, number> = {};
    byType.forEach(r => { by_type[r.anomaly_type] = r.count; });

    return {
      total: stats.total,
      open: stats.open_count,
      resolved: stats.resolved_count,
      by_type
    };
  }
}

export class OperationHistoryRepository {
  findAll(filters?: { entity_type?: string; entity_id?: string }): OperationHistory[] {
    let query = 'SELECT * FROM operation_history WHERE 1=1';
    const params: any[] = [];

    if (filters?.entity_type) {
      query += ' AND entity_type = ?';
      params.push(filters.entity_type);
    }
    if (filters?.entity_id) {
      query += ' AND entity_id = ?';
      params.push(filters.entity_id);
    }

    query += ' ORDER BY created_at DESC';
    return execQuery<OperationHistory>(query, params);
  }

  create(history: Omit<OperationHistory, 'created_at'>): OperationHistory {
    runQuery(
      `INSERT INTO operation_history (id, entity_type, entity_id, operation, operator, previous_status, new_status, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [history.id, history.entity_type, history.entity_id, history.operation, history.operator, history.previous_status, history.new_status, history.details]
    );
    return history as OperationHistory;
  }
}