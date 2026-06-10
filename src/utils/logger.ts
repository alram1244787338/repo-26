export interface RequestLog {
  method: string;
  url: string;
  headers: any;
  body: any;
  params: any;
  query: any;
  timestamp: Date;
}

export interface ResponseLog {
  statusCode: number;
  body: any;
  duration: number;
  timestamp: Date;
}

export class Logger {
  private logs: Array<RequestLog | ResponseLog> = [];

  logRequest(req: RequestLog): void {
    this.logs.push(req);
    console.log(`[REQUEST] ${req.method} ${req.url} - ${req.timestamp.toISOString()}`);
  }

  logResponse(res: ResponseLog): void {
    this.logs.push(res);
    console.log(`[RESPONSE] ${res.statusCode} - ${res.duration}ms - ${res.timestamp.toISOString()}`);
  }

  logError(error: Error, context?: any): void {
    console.error(`[ERROR] ${error.message}`, context);
  }

  logInfo(message: string, data?: any): void {
    console.log(`[INFO] ${message}`, data || '');
  }

  logWarning(message: string, data?: any): void {
    console.warn(`[WARNING] ${message}`, data || '');
  }

  logDebug(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${message}`, data || '');
    }
  }

  getLogs(): Array<RequestLog | ResponseLog> {
    return this.logs;
  }

  clearLogs(): void {
    this.logs = [];
  }
}

export const logger = new Logger();
