export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ErrorResponse {
  success: false;
  message: string;
  code?: string;
  errors?: string[];
  details?: any;
}

export function successResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    message,
    data
  };
}

export function errorResponse(message: string, errors?: string[], code?: string): ErrorResponse {
  return {
    success: false,
    message,
    errors,
    code
  };
}

export function paginatedResponse<T>(
  data: T[],
  page: number,
  pageSize: number,
  total: number
): PaginatedResponse<T> {
  return {
    success: true,
    data,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize)
    }
  };
}

export function createdResponse<T>(data: T, message: string = '创建成功'): ApiResponse<T> {
  return {
    success: true,
    message,
    data
  };
}

export function updatedResponse<T>(data: T, message: string = '更新成功'): ApiResponse<T> {
  return {
    success: true,
    message,
    data
  };
}

export function deletedResponse(message: string = '删除成功'): ApiResponse {
  return {
    success: true,
    message
  };
}

export function notFoundResponse(message: string = '资源不存在'): ErrorResponse {
  return {
    success: false,
    message,
    code: 'NOT_FOUND'
  };
}

export function validationErrorResponse(errors: string[]): ErrorResponse {
  return {
    success: false,
    message: '数据验证失败',
    errors,
    code: 'VALIDATION_ERROR'
  };
}

export function unauthorizedResponse(message: string = '未授权'): ErrorResponse {
  return {
    success: false,
    message,
    code: 'UNAUTHORIZED'
  };
}

export function forbiddenResponse(message: string = '禁止访问'): ErrorResponse {
  return {
    success: false,
    message,
    code: 'FORBIDDEN'
  };
}

export function serverErrorResponse(message: string = '服务器内部错误'): ErrorResponse {
  return {
    success: false,
    message,
    code: 'INTERNAL_SERVER_ERROR'
  };
}
