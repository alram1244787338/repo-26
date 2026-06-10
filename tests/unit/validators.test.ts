import * as validators from '../../src/utils/validators';

describe('Validators', () => {
  describe('validateEmail', () => {
    it('should return true for valid email', () => {
      expect(validators.validateEmail('test@example.com')).toBe(true);
    });

    it('should return false for invalid email', () => {
      expect(validators.validateEmail('invalid-email')).toBe(false);
    });
  });

  describe('validatePhone', () => {
    it('should return true for valid phone number', () => {
      expect(validators.validatePhone('13800138000')).toBe(true);
    });

    it('should return false for invalid phone number', () => {
      expect(validators.validatePhone('12345')).toBe(false);
    });
  });

  describe('validatePositiveNumber', () => {
    it('should return true for positive numbers', () => {
      expect(validators.validatePositiveNumber(10)).toBe(true);
    });

    it('should return false for zero', () => {
      expect(validators.validatePositiveNumber(0)).toBe(false);
    });

    it('should return false for negative numbers', () => {
      expect(validators.validatePositiveNumber(-5)).toBe(false);
    });
  });

  describe('validateRequired', () => {
    it('should return false for null', () => {
      expect(validators.validateRequired(null)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(validators.validateRequired(undefined)).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(validators.validateRequired('')).toBe(false);
    });

    it('should return true for non-empty string', () => {
      expect(validators.validateRequired('test')).toBe(true);
    });

    it('should return true for array with items', () => {
      expect(validators.validateRequired([1, 2, 3])).toBe(true);
    });

    it('should return false for empty array', () => {
      expect(validators.validateRequired([])).toBe(false);
    });
  });

  describe('validateInRange', () => {
    it('should return true for value in range', () => {
      expect(validators.validateInRange(5, 1, 10)).toBe(true);
    });

    it('should return false for value below range', () => {
      expect(validators.validateInRange(0, 1, 10)).toBe(false);
    });

    it('should return false for value above range', () => {
      expect(validators.validateInRange(15, 1, 10)).toBe(false);
    });
  });

  describe('validateStringLength', () => {
    it('should return true for string within length range', () => {
      expect(validators.validateStringLength('hello', 1, 10)).toBe(true);
    });

    it('should return false for string too short', () => {
      expect(validators.validateStringLength('', 1, 10)).toBe(false);
    });

    it('should return false for string too long', () => {
      expect(validators.validateStringLength('hello world', 1, 5)).toBe(false);
    });
  });
});
