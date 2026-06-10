import { getDatabase, initializeSqlJs, saveDatabase } from '../database';
import { v4 as uuidv4 } from 'uuid';

async function runSeeds() {
  await initializeSqlJs();
  const database = getDatabase();

  console.log('开始填充种子数据...');

  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '朝阳门店', 'STORE-CC-001', '北京朝阳区', '张伟', 'active']);
  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '海淀门店', 'STORE-HD-002', '北京海淀区', '李娜', 'active']);
  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '浦东门店', 'STORE-PD-003', '上海浦东区', '王强', 'active']);
  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '天河门店', 'STORE-TH-004', '广州天河区', '陈静', 'active']);
  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '西湖门店', 'STORE-XH-005', '杭州西湖区', '刘洋', 'active']);
  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '南山门店', 'STORE-NS-006', '深圳南山区', '赵敏', 'active']);
  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '玄武门店', 'STORE-XW-007', '南京玄武区', '孙磊', 'active']);
  database.run(`INSERT OR REPLACE INTO stores (id, name, code, region, manager, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [uuidv4(), '江汉门店', 'STORE-JH-008', '武汉江汉区', '周涛', 'active']);

  const doughBatchIds: string[] = [];
  for (let i = 0; i < 8; i++) {
    const id = uuidv4();
    doughBatchIds.push(id);
    const names = ['吐司面团A', '法棍面团B', '可颂面团C', '贝果面团D', '全麦面团E', '抹茶面团F', '巧克力面团G', '蒜香面团H'];
    const statuses = ['completed', 'completed', 'fermenting', 'ready', 'mixing', 'pending', 'completed', 'completed'];
    const ferTimes = [120, 90, 180, 60, 45, 100, 110, 80];
    const responsible = ['张伟', '李娜', '王强', '陈静', '刘洋', '赵敏', '孙磊', '周涛'];
    const notes = ['高品质吐司面团', '法棍专用面团', '可颂丹麦面团', '贝果面团', '全麦乡村面包', '抹茶风味面包', '巧克力丹麦面包', '蒜香法棍'];
    database.run(`INSERT INTO dough_batches (id, batch_number, name, status, responsible_person, fermentation_time, mixing_time, temperature, weight, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [id, `D2025-00${i+1}`, names[i], statuses[i], responsible[i], ferTimes[i], '15:00', 25.5, 50.0, notes[i]]);
  }

  const bakingBatchIds: string[] = [];
  for (let i = 0; i < 5; i++) {
    const id = uuidv4();
    bakingBatchIds.push(id);
    const names = ['早班吐司', '上午法棍', '午间可颂', '下午贝果', '晚班全麦'];
    const statuses = ['completed', 'completed', 'in_progress', 'scheduled', 'pending'];
    const ovenIds = ['OVEN-01', 'OVEN-02', 'OVEN-01', 'OVEN-03', 'OVEN-02'];
    const planned = [200, 150, 100, 80, 120];
    const actual = [195, 148, 95, 0, 0];
    const responsible = ['张伟', '李娜', '王强', '陈静', '刘洋'];
    database.run(`INSERT INTO baking_batches (id, batch_number, name, status, responsible_person, display_batch_id, oven_id, start_time, end_time, planned_quantity, actual_quantity, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [id, `B2025-00${i+1}`, names[i], statuses[i], responsible[i], '', ovenIds[i], `2025-05-25 0${6+i*2}:00:00`, `2025-05-25 0${8+i*2}:00:00`, planned[i], actual[i], '生产记录']);
  }

  for (let i = 0; i < 4; i++) {
    const names = ['早市时段', '午市时段', '下午茶时段', '晚市时段'];
    const lossRates = [8.5, 12.3, 6.8, 15.2];
    const actualLoss = [17, 24, 10, 45];
    const planned = [200, 200, 150, 300];
    database.run(`INSERT INTO display_periods (id, name, start_time, end_time, status, responsible_person, daily_loss_rate, actual_loss, planned_quantity, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [uuidv4(), names[i], `2025-05-25 0${7+i*4}:00:00`, `2025-05-25 0${11+i*4}:00:00`, i === 3 ? 'inactive' : 'active', ['张伟', '李娜', '王强', '陈静'][i], lossRates[i], actualLoss[i], planned[i], '时段记录']);
  }

  for (let i = 0; i < 8; i++) {
    const products = ['经典吐司', '法棍', '可颂', '贝果', '全麦面包', '抹茶可颂', '巧克力丹麦', '蒜香法棍'];
    const storeIds = ['STORE-CC-001', 'STORE-CC-001', 'STORE-CC-001', 'STORE-HD-002', 'STORE-PD-003', 'STORE-TH-004', 'STORE-XH-005', 'STORE-NS-006'];
    const statuses = ['normal', 'low_stock', 'excess', 'stockout', 'normal', 'excess', 'normal', 'low_stock'];
    const replenishment = [0, 30, 0, 50, 0, 0, 0, 20];
    const surplus = [20, 5, 45, 0, 15, 60, 25, 8];
    database.run(`INSERT INTO sales_surplus (id, product_name, batch_id, store_id, status, responsible_person, replenishment_needed, surplus_quantity, sale_date, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [uuidv4(), products[i], i < 5 ? bakingBatchIds[i] : '', storeIds[i], statuses[i], ['张伟', '李娜', '王强', '陈静', '刘洋', '赵敏', '孙磊', '周涛'][i], replenishment[i], surplus[i], '2025-05-25', '销售记录']);
  }

  const lossReasons = [
    ['LR-001', '设备温度异常', 'production', 'high'],
    ['LR-002', '面团发酵过度', 'production', 'medium'],
    ['LR-003', '陈列时间过长', 'display', 'low'],
    ['LR-004', '包装破损', 'storage', 'medium'],
    ['LR-005', '顾客试吃消耗', 'sales', 'low'],
    ['LR-006', '生产计划偏差', 'production', 'high']
  ];
  for (const lr of lossReasons) {
    database.run(`INSERT INTO loss_reasons (id, reason_code, reason_name, category, severity, status, responsible_person, oven_batch_id, resolution, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [uuidv4(), lr[0], lr[1], lr[2], lr[3], 'active', '张伟', bakingBatchIds[0], lr[3] === 'high' ? '已处理' : '', '损耗记录']);
  }

  const suggestions = [
    ['RS-001', '贝果', 'STORE-HD-002', 'approved', 'urgent', 50, 0],
    ['RS-002', '法棍', 'STORE-CC-001', 'pending', 'high', 30, 5],
    ['RS-003', '抹茶可颂', 'STORE-TH-004', 'pending', 'normal', 20, 60],
    ['RS-004', '全麦面包', 'STORE-PD-003', 'approved', 'high', 40, 15],
    ['RS-005', '蒜香法棍', 'STORE-NS-006', 'pending', 'normal', 25, 8]
  ];
  for (const sg of suggestions) {
    database.run(`INSERT INTO replenishment_suggestions (id, suggestion_code, product_name, store_id, status, responsible_person, suggested_quantity, current_stock, priority, fermentation_time_needed, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [uuidv4(), sg[0], sg[1], sg[2], sg[3], '陈静', sg[5], sg[6], sg[4], 60, '补货建议']);
  }

  for (let i = 0; i < 5; i++) {
    database.run(`INSERT INTO processing_records (id, record_number, operation_type, entity_type, entity_id, status, operator, display_batch_id, result, details, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [uuidv4(), `PR-2025-00${i+1}`, ['status_change', 'batch_import', 'anomaly_resolve', 'replenishment_approve', 'quality_check'][i], 'daily_plan', '', 'completed', '张伟', '', 'success', '处理记录']);
  }

  const anomalies = [
    ['ANO-2025-001', 'stockout', 'high', 'open', 'danger', '贝果热销断档'],
    ['ANO-2025-002', 'delay', 'medium', 'resolved', 'warning', '可颂炉次延误'],
    ['ANO-2025-003', 'excess_loss', 'high', 'open', 'danger', '可颂余量过高'],
    ['ANO-2025-004', 'resource_conflict', 'medium', 'investigating', 'warning', 'OVEN-02冲突'],
    ['ANO-2025-005', 'quality_issue', 'low', 'resolved', 'info', '法棍外观瑕疵']
  ];
  for (const an of anomalies) {
    database.run(`INSERT INTO anomaly_events (id, anomaly_code, anomaly_type, severity, status, responsible_person, store_id, daily_loss_amount, affected_batch_id, time_window_start, time_window_end, risk_level, resolution, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
      [uuidv4(), an[0], an[1], an[2], an[3], '陈静', 'STORE-CC-001', an[2] === 'high' ? 25 : 15, bakingBatchIds[0], '2025-05-25 10:00:00', '2025-05-25 11:00:00', an[4], an[3] === 'resolved' ? '已处理' : '', an[5]]);
  }

  saveDatabase();

  console.log('种子数据填充完成，共 54 条记录');
  console.log('- 门店: 8条');
  console.log('- 面团批次: 8条');
  console.log('- 烘焙炉次: 5条');
  console.log('- 陈列时段: 4条');
  console.log('- 销售余量: 8条');
  console.log('- 损耗原因: 6条');
  console.log('- 补货建议: 5条');
  console.log('- 处理记录: 5条');
  console.log('- 异常事件: 5条');
}

if (require.main === module) {
  runSeeds().catch(console.error);
}

export { runSeeds };