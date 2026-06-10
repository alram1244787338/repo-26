import { initializeSqlJs, getDatabase, closeDatabase, saveDatabase, initializeDatabase } from '../database';

export async function resetDatabase() {
  console.log('开始重置数据库...');

  await initializeSqlJs();
  initializeDatabase();
  const database = getDatabase();

  const tables = [
    'operation_history',
    'anomaly_events',
    'processing_records',
    'replenishment_suggestions',
    'loss_reasons',
    'sales_surplus',
    'display_periods',
    'baking_batches',
    'dough_batches',
    'daily_plans',
    'stores'
  ];

  for (const table of tables) {
    database.run(`DELETE FROM ${table}`);
  }

  saveDatabase();
  closeDatabase();

  console.log('数据库已重置，所有数据已清除');
}

if (require.main === module) {
  resetDatabase().catch(console.error);
}