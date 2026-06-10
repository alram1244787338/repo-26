import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import path from 'path';
import fs from 'fs';
import { config } from '../config';

let db: SqlJsDatabase | null = null;

export async function initializeSqlJs(): Promise<SqlJsDatabase> {
  const SQL = await initSqlJs();
  const dbPath = config.database.path;
  const dbDir = path.dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  return db;
}

export function getDatabase(): SqlJsDatabase {
  if (!db) {
    throw new Error('Database not initialized. Call initializeSqlJs() first.');
  }
  return db;
}

export function saveDatabase(): void {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    const dbPath = config.database.path;
    const dbDir = path.dirname(dbPath);

    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    fs.writeFileSync(dbPath, buffer);
  }
}

export function closeDatabase(): void {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
}

export function runQuery(sql: string, params: any[] = []): void {
  const database = getDatabase();
  database.run(sql, params);
  saveDatabase();
}

export function execQuery<T>(sql: string, params: any[] = []): T[] {
  const database = getDatabase();
  const stmt = database.prepare(sql);
  stmt.bind(params);

  const results: T[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row as T);
  }
  stmt.free();

  return results;
}

export function getOne<T>(sql: string, params: any[] = []): T | undefined {
  const results = execQuery<T>(sql, params);
  return results[0];
}

export function initializeDatabase(): void {
  const database = getDatabase();

  database.run(`
    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      region TEXT,
      manager TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS daily_plans (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      plan_date TEXT NOT NULL,
      status TEXT DEFAULT 'draft',
      responsible_person TEXT,
      oven_count INTEGER,
      expected_output INTEGER,
      actual_output INTEGER,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (store_id) REFERENCES stores(id)
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS dough_batches (
      id TEXT PRIMARY KEY,
      batch_number TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      responsible_person TEXT,
      fermentation_time INTEGER,
      mixing_time TEXT,
      temperature REAL,
      weight REAL,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS baking_batches (
      id TEXT PRIMARY KEY,
      batch_number TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      responsible_person TEXT,
      display_batch_id TEXT,
      oven_id TEXT,
      start_time TEXT,
      end_time TEXT,
      planned_quantity INTEGER,
      actual_quantity INTEGER,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS display_periods (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      responsible_person TEXT,
      daily_loss_rate REAL,
      actual_loss INTEGER,
      planned_quantity INTEGER,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS sales_surplus (
      id TEXT PRIMARY KEY,
      product_name TEXT NOT NULL,
      batch_id TEXT,
      store_id TEXT NOT NULL,
      status TEXT DEFAULT 'normal',
      responsible_person TEXT,
      replenishment_needed INTEGER DEFAULT 0,
      surplus_quantity INTEGER,
      planned_quantity INTEGER,
      actual_loss INTEGER,
      sale_date TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS loss_reasons (
      id TEXT PRIMARY KEY,
      reason_code TEXT UNIQUE NOT NULL,
      reason_name TEXT NOT NULL,
      category TEXT,
      severity TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'active',
      responsible_person TEXT,
      oven_batch_id TEXT,
      resolution TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS replenishment_suggestions (
      id TEXT PRIMARY KEY,
      suggestion_code TEXT UNIQUE NOT NULL,
      product_name TEXT NOT NULL,
      store_id TEXT,
      status TEXT DEFAULT 'pending',
      responsible_person TEXT,
      suggested_quantity INTEGER,
      current_stock INTEGER,
      priority TEXT DEFAULT 'normal',
      fermentation_time_needed INTEGER,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS processing_records (
      id TEXT PRIMARY KEY,
      record_number TEXT UNIQUE NOT NULL,
      operation_type TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      status TEXT DEFAULT 'completed',
      operator TEXT,
      display_batch_id TEXT,
      result TEXT,
      details TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS anomaly_events (
      id TEXT PRIMARY KEY,
      anomaly_code TEXT UNIQUE NOT NULL,
      anomaly_type TEXT NOT NULL,
      severity TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'open',
      responsible_person TEXT,
      store_id TEXT,
      daily_loss_amount INTEGER,
      affected_batch_id TEXT,
      time_window_start TEXT,
      time_window_end TEXT,
      risk_level TEXT,
      resolution TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS operation_history (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      operator TEXT,
      previous_status TEXT,
      new_status TEXT,
      details TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`CREATE INDEX IF NOT EXISTS idx_daily_plans_store ON daily_plans(store_id)`);
  database.run(`CREATE INDEX IF NOT EXISTS idx_daily_plans_date ON daily_plans(plan_date)`);
  database.run(`CREATE INDEX IF NOT EXISTS idx_dough_batches_status ON dough_batches(status)`);
  database.run(`CREATE INDEX IF NOT EXISTS idx_baking_batches_oven ON baking_batches(oven_id)`);
  database.run(`CREATE INDEX IF NOT EXISTS idx_anomaly_events_type ON anomaly_events(anomaly_type)`);
  database.run(`CREATE INDEX IF NOT EXISTS idx_anomaly_events_severity ON anomaly_events(severity)`);
  database.run(`CREATE INDEX IF NOT EXISTS idx_sales_surplus_date ON sales_surplus(sale_date)`);

  saveDatabase();

  console.log('Database initialized successfully');
}