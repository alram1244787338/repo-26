import { app } from '../../src/index';
import request from 'supertest';

describe('Health Check API', () => {
  it('should return healthy status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('healthy');
    expect(response.body.service).toBe('bakery-daily-plan-validation-service');
  });
});

describe('Root API', () => {
  it('should return API information', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('烘焙日计划损耗批量导入校验服务');
  });
});