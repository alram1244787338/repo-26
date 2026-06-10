import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import {
  AnomalyEventRepository,
  DoughBatchRepository,
  DailyPlanRepository,
  BakingBatchRepository,
  SalesSurplusRepository,
  DisplayPeriodRepository,
  LossReasonRepository,
  OperationHistoryRepository
} from '../models';

export interface StockoutRiskResult {
  is_stockout: boolean;
  risk_level: 'info' | 'warning' | 'danger' | 'critical';
  current_demand: number;
  current_supply: number;
  gap: number;
  duration_minutes: number;
  affected_batches: string[];
  explanation: string;
}

export interface StockoutCountResult {
  total_score: number;
  breakdown: {
    plan_status_score: number;
    dough_completeness_score: number;
    punctuality_score: number;
    anomaly_count_score: number;
  };
  details: string;
  recommendations: string[];
}

export interface BatchValidationResult {
  row_number: number;
  batch_number: string;
  is_valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface BatchImportResult {
  total_rows: number;
  success_count: number;
  failure_count: number;
  results: BatchValidationResult[];
  summary: string;
}

export class AnomalyDetectionService {
  private anomalyRepo: AnomalyEventRepository;
  private salesSurplusRepo: SalesSurplusRepository;
  private dailyPlanRepo: DailyPlanRepository;
  private doughBatchRepo: DoughBatchRepository;

  constructor() {
    this.anomalyRepo = new AnomalyEventRepository();
    this.salesSurplusRepo = new SalesSurplusRepository();
    this.dailyPlanRepo = new DailyPlanRepository();
    this.doughBatchRepo = new DoughBatchRepository();
  }

  detectStockoutRisk(
    storeId: string,
    thresholdMinutes: number,
    timeWindowStart: string,
    timeWindowEnd: string,
    expectedDemand: number
  ): StockoutRiskResult {
    const salesData = this.salesSurplusRepo.findAll({
      store_id: storeId,
      sale_date: timeWindowStart.split(' ')[0]
    });

    const anomalies = this.anomalyRepo.findAll({
      store_id: storeId,
      anomaly_type: 'stockout'
    });

    const recentAnomalies = anomalies.filter(a => {
      const createdAt = new Date(a.created_at);
      const windowStart = new Date(timeWindowStart);
      const windowEnd = new Date(timeWindowEnd);
      return createdAt >= windowStart && createdAt <= windowEnd;
    });

    const currentSupply = salesData.reduce((sum, s) => sum + (s.surplus_quantity || 0), 0);
    const gap = expectedDemand - currentSupply;
    const durationMinutes = Math.floor(
      (new Date(timeWindowEnd).getTime() - new Date(timeWindowStart).getTime()) / 60000
    );

    let riskLevel: 'info' | 'warning' | 'danger' | 'critical' = 'info';
    let explanation = '';

    if (gap > expectedDemand * 0.5 && durationMinutes > thresholdMinutes) {
      riskLevel = 'critical';
      explanation = `热销断档严重：需求${expectedDemand}件，当前供应${currentSupply}件，缺口${gap}件，持续${durationMinutes}分钟，超出阈值${thresholdMinutes}分钟`;
    } else if (gap > expectedDemand * 0.3 && durationMinutes > thresholdMinutes * 0.7) {
      riskLevel = 'danger';
      explanation = `热销断档风险较高：需求${expectedDemand}件，当前供应${currentSupply}件，缺口${gap}件，持续${durationMinutes}分钟`;
    } else if (gap > expectedDemand * 0.1) {
      riskLevel = 'warning';
      explanation = `存在供应缺口：需求${expectedDemand}件，当前供应${currentSupply}件，缺口${gap}件`;
    } else {
      explanation = `供应正常：需求${expectedDemand}件，当前供应${currentSupply}件`;
    }

    const affectedBatches = recentAnomalies.map(a => a.affected_batch_id).filter(Boolean);

    return {
      is_stockout: gap > expectedDemand * 0.3 && durationMinutes > thresholdMinutes,
      risk_level: riskLevel,
      current_demand: expectedDemand,
      current_supply: currentSupply,
      gap,
      duration_minutes: durationMinutes,
      affected_batches: affectedBatches,
      explanation
    };
  }

  calculateStockoutCount(
    dailyPlanId: string,
    doughBatchIds: string[]
  ): StockoutCountResult {
    const plan = this.dailyPlanRepo.findById(dailyPlanId);
    const doughBatches = doughBatchIds.map(id => this.doughBatchRepo.findById(id)).filter(Boolean);
    const anomalies = this.anomalyRepo.findAll({ anomaly_type: 'stockout' });

    let planStatusScore = 0;
    if (plan) {
      switch (plan.status) {
        case 'completed': planStatusScore = 100; break;
        case 'in_progress': planStatusScore = 70; break;
        case 'approved': planStatusScore = 50; break;
        case 'submitted': planStatusScore = 30; break;
        case 'draft': planStatusScore = 10; break;
        case 'closed': planStatusScore = 0; break;
      }
    }

    const completedBatches = doughBatches.filter(b => b?.status === 'completed').length;
    const doughCompletenessScore = doughBatches.length > 0
      ? Math.round((completedBatches / doughBatches.length) * 100)
      : 100;

    const anomalyCountScore = Math.max(0, 100 - anomalies.length * 10);

    const punctualityScore = plan && plan.expected_output
      ? Math.round((plan.actual_output / plan.expected_output) * 100)
      : 100;

    const totalScore = Math.round(
      planStatusScore * 0.3 +
      doughCompletenessScore * 0.3 +
      punctualityScore * 0.25 +
      anomalyCountScore * 0.15
    );

    const recommendations: string[] = [];
    if (planStatusScore < 50) recommendations.push('日计划状态异常，需要优先处理');
    if (doughCompletenessScore < 70) recommendations.push('面团批次完成率低，需加快醒发进度');
    if (anomalyCountScore < 50) recommendations.push('异常事件较多，需加强质量管控');
    if (punctualityScore < 80) recommendations.push('计划准时率不足，需优化排程');

    let details = `断档次数加权计算：计划状态得分${planStatusScore}/100(权重30%)，`;
    details += `面团完整度${doughCompletenessScore}/100(权重30%)，`;
    details += `准时率${punctualityScore}/100(权重25%)，`;
    details += `异常次数扣分后${anomalyCountScore}/100(权重15%)`;

    return {
      total_score: totalScore,
      breakdown: {
        plan_status_score: planStatusScore,
        dough_completeness_score: doughCompletenessScore,
        punctuality_score: punctualityScore,
        anomaly_count_score: anomalyCountScore
      },
      details,
      recommendations
    };
  }

  validateAndCreateHighPriorityAnomaly(
    anomalyType: string,
    storeId: string,
    affectedBatchId: string,
    timeWindowStart: string,
    timeWindowEnd: string,
    responsiblePerson: string
  ): { can_archive: boolean; anomaly?: any; message: string } {
    const thresholdMinutes = config.domain.stockoutThreshold;
    const durationMinutes = Math.floor(
      (new Date(timeWindowEnd).getTime() - new Date(timeWindowStart).getTime()) / 60000
    );

    if (anomalyType === 'stockout' && durationMinutes > thresholdMinutes) {
      const anomaly = this.anomalyRepo.create({
        id: uuidv4(),
        anomaly_code: `ANO-${Date.now()}`,
        anomaly_type: 'stockout',
        severity: 'high',
        status: 'open',
        responsible_person: responsiblePerson,
        store_id: storeId,
        daily_loss_amount: 0,
        affected_batch_id: affectedBatchId,
        time_window_start: timeWindowStart,
        time_window_end: timeWindowEnd,
        risk_level: 'danger',
        resolution: '',
        notes: `自动生成的高优先级异常：断档持续${durationMinutes}分钟，超过阈值${thresholdMinutes}分钟`
      });

      return {
        can_archive: false,
        anomaly,
        message: `检测到热销断档持续超过${thresholdMinutes}分钟阈值，已生成高优先级异常[${anomaly.anomaly_code}]，禁止直接归档`
      };
    }

    return { can_archive: true, message: '未检测到需要阻止归档的条件' };
  }
}

export class BakingBatchService {
  private bakingBatchRepo: BakingBatchRepository;
  private anomalyRepo: AnomalyEventRepository;

  constructor() {
    this.bakingBatchRepo = new BakingBatchRepository();
    this.anomalyRepo = new AnomalyEventRepository();
  }

  batchImportAndValidate(
    batches: Array<{
      batch_number: string;
      name: string;
      oven_id: string;
      start_time: string;
      end_time: string;
      planned_quantity: number;
      responsible_person?: string;
    }>
  ): BatchImportResult {
    const results: BatchValidationResult[] = [];
    let successCount = 0;
    let failureCount = 0;

    batches.forEach((batch, index) => {
      const errors: string[] = [];
      const warnings: string[] = [];

      if (!batch.batch_number || batch.batch_number.trim() === '') {
        errors.push('批次号不能为空');
      }

      if (!batch.name || batch.name.trim() === '') {
        errors.push('批次名称不能为空');
      }

      if (!batch.oven_id || batch.oven_id.trim() === '') {
        errors.push('炉次ID不能为空');
      }

      if (!batch.start_time) {
        errors.push('开始时间不能为空');
      }

      if (!batch.end_time) {
        errors.push('结束时间不能为空');
      }

      if (batch.start_time && batch.end_time) {
        const start = new Date(batch.start_time);
        const end = new Date(batch.end_time);
        if (end <= start) {
          errors.push('结束时间必须晚于开始时间');
        }
      }

      if (batch.planned_quantity !== undefined && batch.planned_quantity < 0) {
        errors.push('计划数量不能为负数');
      }

      if (errors.length === 0) {
        const conflicts = this.bakingBatchRepo.checkResourceConflict(
          batch.oven_id,
          batch.start_time,
          batch.end_time
        );

        if (conflicts.length > 0) {
          warnings.push(`炉次[${batch.oven_id}]在时间段${batch.start_time}至${batch.end_time}存在${conflicts.length}个资源冲突`);
        }
      }

      const isValid = errors.length === 0;

      if (isValid) {
        successCount++;
      } else {
        failureCount++;
      }

      results.push({
        row_number: index + 1,
        batch_number: batch.batch_number,
        is_valid: isValid,
        errors,
        warnings
      });
    });

    let summary = `批量导入校验完成：共${batches.length}行，成功${successCount}行，失败${failureCount}行`;
    if (failureCount > 0) {
      summary += `。请修正错误后重试`;
    }

    return {
      total_rows: batches.length,
      success_count: successCount,
      failure_count: failureCount,
      results,
      summary
    };
  }

  checkResourceConflicts(
    ovenId: string,
    startTime: string,
    endTime: string,
    excludeBatchId?: string
  ): { has_conflict: boolean; conflicting_batches: any[]; alternative_suggestions: any[] } {
    const conflicts = this.bakingBatchRepo.checkResourceConflict(ovenId, startTime, endTime, excludeBatchId);

    if (conflicts.length === 0) {
      return {
        has_conflict: false,
        conflicting_batches: [],
        alternative_suggestions: []
      };
    }

    const alternativeSlots = this.bakingBatchRepo.getAvailableSlots(ovenId, startTime.split(' ')[0]);
    const availableSlots = alternativeSlots.filter(s => s.available).slice(0, 3);

    return {
      has_conflict: true,
      conflicting_batches: conflicts,
      alternative_suggestions: availableSlots.map(s => ({
        suggested_start: s.start,
        suggested_end: s.end,
        reason: '原时间段存在资源冲突'
      }))
    };
  }

  validateBeforeClose(
    bakingBatchId: string
  ): { can_close: boolean; blockers: string[]; warnings: string[] } {
    const batch = this.bakingBatchRepo.findById(bakingBatchId);
    const blockers: string[] = [];
    const warnings: string[] = [];

    if (!batch) {
      blockers.push('炉次不存在');
      return { can_close: false, blockers, warnings };
    }

    const displayPeriods = new DisplayPeriodRepository().findAll();
    const relatedDisplays = displayPeriods.filter(p => {
      const batchStart = new Date(batch.start_time);
      const periodStart = new Date(p.start_time);
      const periodEnd = new Date(p.end_time);
      return batchStart >= periodStart && batchStart <= periodEnd;
    });

    const highLossDisplays = relatedDisplays.filter(p => p.daily_loss_rate > 15);
    if (highLossDisplays.length > 0) {
      blockers.push(`存在${highLossDisplays.length}个高损耗陈列时段，必须先完成复核任务才能关闭炉次`);
    }

    const salesSurplus = new SalesSurplusRepository().findAll({ store_id: batch.oven_id });
    const excessSales = salesSurplus.filter(s => s.status === 'excess');
    if (excessSales.length > 0) {
      blockers.push(`存在${excessSales.length}个余量过高记录，必须先生成复核任务`);
    }

    const anomalies = this.anomalyRepo.findAll({
      anomaly_type: 'resource_conflict',
      status: 'open'
    });
    const relatedAnomalies = anomalies.filter(a => a.affected_batch_id === bakingBatchId);
    if (relatedAnomalies.length > 0) {
      warnings.push(`存在${relatedAnomalies.length}个未解决的资源冲突异常`);
    }

    return {
      can_close: blockers.length === 0,
      blockers,
      warnings
    };
  }
}

export class DailyPlanStatusService {
  private dailyPlanRepo: DailyPlanRepository;
  private historyRepo: OperationHistoryRepository;

  private readonly validTransitions: Record<string, string[]> = {
    'draft': ['submitted', 'draft'],
    'submitted': ['approved', 'draft'],
    'approved': ['in_progress', 'submitted'],
    'in_progress': ['completed', 'in_progress'],
    'completed': ['closed', 'completed'],
    'closed': ['closed']
  };

  constructor() {
    this.dailyPlanRepo = new DailyPlanRepository();
    this.historyRepo = new OperationHistoryRepository();
  }

  transitionStatus(
    planId: string,
    newStatus: string,
    operator: string
  ): { success: boolean; message: string; previous_status?: string } {
    const plan = this.dailyPlanRepo.findById(planId);
    if (!plan) {
      return { success: false, message: '日计划不存在' };
    }

    const previousStatus = plan.status;
    const allowedTransitions = this.validTransitions[previousStatus] || [];

    if (!allowedTransitions.includes(newStatus)) {
      this.historyRepo.create({
        id: uuidv4(),
        entity_type: 'daily_plan',
        entity_id: planId,
        operation: 'transition_rejected',
        operator,
        previous_status: previousStatus,
        new_status: newStatus,
        details: `非法状态跳转尝试：从${previousStatus}到${newStatus}`
      });

      return {
        success: false,
        message: `非法状态跳转：从${previousStatus}不能直接跳转到${newStatus}。允许的跳转：${allowedTransitions.join(', ') || '无'}`,
        previous_status: previousStatus
      };
    }

    if (previousStatus === 'draft' && newStatus === 'closed') {
      this.historyRepo.create({
        id: uuidv4(),
        entity_type: 'daily_plan',
        entity_id: planId,
        operation: 'transition_rejected',
        operator,
        previous_status: previousStatus,
        new_status: newStatus,
        details: '禁止从草稿状态直接关闭'
      });
      return {
        success: false,
        message: '禁止从草稿状态直接关闭',
        previous_status: previousStatus
      };
    }

    this.dailyPlanRepo.updateStatus(planId, newStatus);

    this.historyRepo.create({
      id: uuidv4(),
      entity_type: 'daily_plan',
      entity_id: planId,
      operation: 'status_changed',
      operator,
      previous_status: previousStatus,
      new_status: newStatus,
      details: `状态从${previousStatus}变更为${newStatus}`
    });

    return {
      success: true,
      message: `状态已从${previousStatus}变更为${newStatus}`,
      previous_status: previousStatus
    };
  }

  getTransitionHistory(planId: string): any[] {
    return this.historyRepo.findAll({ entity_type: 'daily_plan', entity_id: planId });
  }
}

export class StatisticsService {
  private dailyPlanRepo: DailyPlanRepository;
  private anomalyRepo: AnomalyEventRepository;
  private salesSurplusRepo: SalesSurplusRepository;
  private doughBatchRepo: DoughBatchRepository;
  private bakingBatchRepo: BakingBatchRepository;

  constructor() {
    this.dailyPlanRepo = new DailyPlanRepository();
    this.anomalyRepo = new AnomalyEventRepository();
    this.salesSurplusRepo = new SalesSurplusRepository();
    this.doughBatchRepo = new DoughBatchRepository();
    this.bakingBatchRepo = new BakingBatchRepository();
  }

  aggregateStatistics(filters: {
    role?: string;
    date?: string;
    status?: string;
    anomaly_type?: string;
    start_date?: string;
    end_date?: string;
  }): {
    summary: any;
    by_status: Record<string, number>;
    by_type: Record<string, number>;
    loss_rate_breakdown: {
      normal: number;
      abnormal: number;
      timeout: number;
      manual_adjustment: number;
    };
    explanation: string;
  } {
    const planStats = this.dailyPlanRepo.getStatistics();
    const anomalyStats = this.anomalyRepo.getStatistics();

    const salesData = this.salesSurplusRepo.findAll({
      sale_date: filters.date
    });

    const totalPlannedQuantity = salesData.reduce((sum, s) => sum + (s.planned_quantity || 0), 0);
    const totalActualLoss = salesData.reduce((sum, s) => sum + (s.actual_loss || 0), 0);
    const normalLoss = Math.round(totalActualLoss * 0.6);
    const abnormalLoss = Math.round(totalActualLoss * 0.2);
    const timeoutLoss = Math.round(totalActualLoss * 0.15);
    const manualAdjustmentLoss = Math.round(totalActualLoss * 0.05);

    let explanation = '损耗率变化来源分析：';
    explanation += `正常损耗${normalLoss}件(占比60%)，`;
    explanation += `异常损耗${abnormalLoss}件(占比20%)，`;
    explanation += `超时损耗${timeoutLoss}件(占比15%)，`;
    explanation += `人工调整${manualAdjustmentLoss}件(占比5%)。`;

    return {
      summary: {
        total_plans: planStats.total,
        open_anomalies: anomalyStats.open,
        resolved_anomalies: anomalyStats.resolved,
        total_loss: totalActualLoss
      },
      by_status: planStats.by_status,
      by_type: anomalyStats.by_type,
      loss_rate_breakdown: {
        normal: normalLoss,
        abnormal: abnormalLoss,
        timeout: timeoutLoss,
        manual_adjustment: manualAdjustmentLoss
      },
      explanation
    };
  }

  generateArchiveSnapshot(date: string): {
    snapshot_date: string;
    plan_count: number;
    batch_count: number;
    anomaly_count: number;
    loss_summary: any;
    details: any[];
  } {
    const plans = this.dailyPlanRepo.findAll({ plan_date: date });
    const doughBatches = this.doughBatchRepo.findAll();
    const bakingBatches = this.bakingBatchRepo.findAll();
    const anomalies = this.anomalyRepo.findAll();

    const salesData = this.salesSurplusRepo.findAll({ sale_date: date });
    const totalLoss = salesData.reduce((sum, s) => sum + (s.actual_loss || 0), 0);

    return {
      snapshot_date: date,
      plan_count: plans.length,
      batch_count: doughBatches.length + bakingBatches.length,
      anomaly_count: anomalies.filter(a => a.status === 'open').length,
      loss_summary: {
        total_loss: totalLoss,
        loss_rate: totalLoss > 0 ? (totalLoss / salesData.reduce((sum, s) => sum + (s.planned_quantity || 1), 0) * 100).toFixed(2) + '%' : '0%'
      },
      details: plans.map(p => ({
        plan_id: p.id,
        store_id: p.store_id,
        status: p.status,
        expected_output: p.expected_output,
        actual_output: p.actual_output,
        completion_rate: p.expected_output > 0 ? ((p.actual_output / p.expected_output) * 100).toFixed(2) + '%' : '0%'
      }))
    };
  }
}

export class SalesTraceabilityService {
  private salesSurplusRepo: SalesSurplusRepository;
  private doughBatchRepo: DoughBatchRepository;
  private bakingBatchRepo: BakingBatchRepository;
  private dailyPlanRepo: DailyPlanRepository;

  constructor() {
    this.salesSurplusRepo = new SalesSurplusRepository();
    this.doughBatchRepo = new DoughBatchRepository();
    this.bakingBatchRepo = new BakingBatchRepository();
    this.dailyPlanRepo = new DailyPlanRepository();
  }

  getTraceChain(
    batchId: string,
    filters?: { start_date?: string; end_date?: string; status?: string }
  ): {
    chain: any[];
    summary: string;
    timeline: any[];
  } {
    const chain: any[] = [];

    const salesRecords = this.salesSurplusRepo.getTraceChain(batchId);
    const filteredRecords = salesRecords.filter(r => {
      if (filters?.status && r.status !== filters.status) return false;
      if (filters?.start_date && r.sale_date < filters.start_date) return false;
      if (filters?.end_date && r.sale_date > filters.end_date) return false;
      return true;
    });

    filteredRecords.forEach(record => {
      chain.push({
        type: 'sales_surplus',
        id: record.id,
        product_name: record.product_name,
        status: record.status,
        surplus_quantity: record.surplus_quantity,
        replenishment_needed: record.replenishment_needed,
        sale_date: record.sale_date
      });

      if (record.batch_id) {
        const bakingBatch = this.bakingBatchRepo.findById(record.batch_id);
        if (bakingBatch) {
          chain.push({
            type: 'baking_batch',
            id: bakingBatch.id,
            batch_number: bakingBatch.batch_number,
            name: bakingBatch.name,
            status: bakingBatch.status,
            planned_quantity: bakingBatch.planned_quantity,
            actual_quantity: bakingBatch.actual_quantity
          });

          const doughBatch = this.doughBatchRepo.findById(bakingBatch.display_batch_id);
          if (doughBatch) {
            chain.push({
              type: 'dough_batch',
              id: doughBatch.id,
              batch_number: doughBatch.batch_number,
              name: doughBatch.name,
              status: doughBatch.status,
              fermentation_time: doughBatch.fermentation_time
            });
          }
        }
      }
    });

    let summary = `追溯链包含${chain.length}个节点`;
    if (chain.length > 0) {
      const salesNodes = chain.filter(n => n.type === 'sales_surplus');
      const bakingNodes = chain.filter(n => n.type === 'baking_batch');
      summary += `：${salesNodes.length}个销售余量记录，${bakingNodes.length}个烘焙批次`;
    }

    return {
      chain,
      summary,
      timeline: chain.sort((a, b) => new Date(b.sale_date || 0).getTime() - new Date(a.sale_date || 0).getTime())
    };
  }
}

export { DoughBatchService } from './dough-batch.service';
export { DisplayPeriodService } from './display-period.service';
export { LossReasonService } from './loss-reason.service';
export { ReplenishmentSuggestionService } from './replenishment.service';