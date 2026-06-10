export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

export function validateIdCard(idCard: string): boolean {
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return idCardRegex.test(idCard);
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function validateDate(dateString: string): boolean {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

export function validateDateRange(startDate: string, endDate: string): boolean {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return start <= end;
}

export function validatePositiveNumber(value: number): boolean {
  return typeof value === 'number' && value > 0;
}

export function validateNonNegativeNumber(value: number): boolean {
  return typeof value === 'number' && value >= 0;
}

export function validateInteger(value: number): boolean {
  return Number.isInteger(value);
}

export function validateInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

export function validateStringLength(str: string, min: number, max: number): boolean {
  return str.length >= min && str.length <= max;
}

export function validateRequired(value: any): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export function validateEnum<T>(value: T, enumValues: T[]): boolean {
  return enumValues.includes(value);
}

export function validateCode(code: string, prefix: string): boolean {
  const codeRegex = new RegExp(`^${prefix}-\\d+-[A-Z0-9]+$`);
  return codeRegex.test(code);
}
