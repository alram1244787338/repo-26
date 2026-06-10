export const DAILY_PLAN_STATUS = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CLOSED: 'closed',
  CANCELLED: 'cancelled'
} as const;

export const DOUGH_BATCH_STATUS = {
  PENDING: 'pending',
  MIXING: 'mixing',
  FERMENTING: 'fermenting',
  READY: 'ready',
  IN_USE: 'in_use',
  COMPLETED: 'completed',
  DISCARDED: 'discarded'
} as const;

export const BAKING_BATCH_STATUS = {
  PENDING: 'pending',
  BAKING: 'baking',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
} as const;

export const DISPLAY_PERIOD_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  CLOSED: 'closed'
} as const;

export const SALES_SURPLUS_STATUS = {
  NORMAL: 'normal',
  LOW_STOCK: 'low_stock',
  OUT_OF_STOCK: 'out_of_stock',
  EXCESS: 'excess'
} as const;

export const ANOMALY_TYPE = {
  STOCKOUT: 'stockout',
  EXCESS_LOSS: 'excess_loss',
  DELAY: 'delay',
  QUALITY_ISSUE: 'quality_issue',
  RESOURCE_CONFLICT: 'resource_conflict'
} as const;

export const ANOMALY_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
} as const;

export const ANOMALY_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
} as const;

export const PRIORITY = {
  LOW: 'low',
  NORMAL: 'normal',
  HIGH: 'high',
  URGENT: 'urgent'
} as const;

export const RISK_LEVEL = {
  INFO: 'info',
  WARNING: 'warning',
  DANGER: 'danger',
  CRITICAL: 'critical'
} as const;

export const LOSS_CATEGORY = {
  PRODUCTION: 'production',
  DISPLAY: 'display',
  SALES: 'sales',
  QUALITY: 'quality',
  OTHER: 'other'
} as const;

export const OPERATION_TYPE = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  STATUS_CHANGE: 'status_change',
  IMPORT: 'import',
  EXPORT: 'export'
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const;

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE'
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100
} as const;

export const DATE_FORMAT = {
  DATE: 'YYYY-MM-DD',
  TIME: 'HH:mm:ss',
  DATETIME: 'YYYY-MM-DD HH:mm:ss',
  TIMESTAMP: 'YYYY-MM-DDTHH:mm:ss.SSSZ'
} as const;
