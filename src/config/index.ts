import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    path: process.env.DB_PATH || './data/bakery.db'
  },
  domain: {
    stockoutThreshold: parseInt(process.env.STOCKOUT_THRESHOLD || '30', 10),
    timeWindowMinutes: parseInt(process.env.TIME_WINDOW_MINUTES || '60', 10),
    highPriorityAnomaly: process.env.HIGH_PRIORITY_ANOMALY === 'true',
    maxRetryAttempts: parseInt(process.env.MAX_RETRY_ATTEMPTS || '3', 10)
  },
  cors: {
    origin: process.env.CORS_ORIGIN || '*'
  }
};