import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { config } from './config';
import { initializeSqlJs, initializeDatabase, closeDatabase } from './database';
import routes from './routes';
import domainRoutes from './routes/domain';
import { notFoundHandler, errorHandler } from './utils/middleware';

const app: Application = express();

app.use(cors({ origin: config.cors.origin }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'bakery-daily-plan-validation-service'
  });
});

app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: '烘焙日计划损耗批量导入校验服务',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      stores: '/api/stores',
      dailyPlans: '/api/daily-plans',
      doughBatches: '/api/dough-batches',
      bakingBatches: '/api/baking-batches',
      displayPeriods: '/api/display-periods',
      salesSurplus: '/api/sales-surplus',
      lossReasons: '/api/loss-reasons',
      replenishments: '/api/replenishments',
      processingRecords: '/api/processing-records',
      anomalies: '/api/anomalies',
      domain: {
        statusTransition: '/api/domain/daily-plans/:id/status/transition',
        batchImport: '/api/domain/baking-batches/batch-import',
        stockoutDetect: '/api/domain/anomalies/stockout/detect',
        stockoutCount: '/api/domain/anomalies/stockout/count',
        traceability: '/api/domain/sales-surplus/trace',
        statistics: '/api/domain/statistics/aggregate',
        archiveSnapshot: '/api/domain/statistics/archive-snapshot'
      }
    }
  });
});

app.use('/api', routes);
app.use('/api/domain', domainRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await initializeSqlJs();
    initializeDatabase();

    const PORT = config.port;
    app.listen(PORT, () => {
      console.log(`烘焙日计划损耗批量导入校验服务已启动，端口: ${PORT}`);
      console.log(`健康检查: http://localhost:${PORT}/health`);
      console.log(`API文档: http://localhost:${PORT}/`);
    });
  } catch (error) {
    console.error('启动服务失败:', error);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', () => {
  closeDatabase();
  process.exit(0);
});

export { app };

if (require.main === module) {
  startServer();
}