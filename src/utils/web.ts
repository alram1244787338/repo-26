import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  logger.logRequest({
    method: req.method,
    url: req.url,
    headers: req.headers,
    body: req.body,
    params: req.params,
    query: req.query,
    timestamp: new Date()
  });

  const originalSend = res.send;
  res.send = function (body: any) {
    const duration = Date.now() - start;
    logger.logResponse({
      statusCode: res.statusCode,
      body,
      duration,
      timestamp: new Date()
    });
    return originalSend.call(this, body);
  };

  next();
}

export function requestId(req: Request, res: Response, next: NextFunction): void {
  const requestId = Math.random().toString(36).substring(2, 15);
  (req as any).requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
}

export function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
}

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();

  if (!(global as any).requestCounts) {
    (global as any).requestCounts = {};
  }

  const counts = (global as any).requestCounts;
  if (!counts[ip]) {
    counts[ip] = { count: 0, resetTime: now + 60000 };
  }

  if (now > counts[ip].resetTime) {
    counts[ip] = { count: 0, resetTime: now + 60000 };
  }

  counts[ip].count++;

  if (counts[ip].count > 100) {
    res.status(429).json({
      success: false,
      message: '请求过于频繁，请稍后再试'
    });
    return;
  }

  next();
}
