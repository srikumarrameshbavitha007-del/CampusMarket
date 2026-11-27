import { Category, Condition, ListingStatus, ReportReason } from '@prisma/client';
import { ApiError } from './ApiError.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const VALID_CATEGORIES: ReadonlyArray<Category> = [
  'BOOKS',
  'CALCULATORS',
  'LAB_EQUIPMENT',
  'ELECTRONICS',
  'STATIONERY',
  'FURNITURE',
  'OTHER',
];

export const VALID_CONDITIONS: ReadonlyArray<Condition> = [
  'NEW',
  'LIKE_NEW',
  'GOOD',
  'FAIR',
];

export const VALID_STATUSES: ReadonlyArray<ListingStatus> = [
  'AVAILABLE',
  'SOLD',
];

export const VALID_REPORT_REASONS: ReadonlyArray<ReportReason> = [
  'SPAM',
  'WRONG_INFO',
  'INAPPROPRIATE',
  'SCAM',
  'OTHER',
];

export function parsePositiveInt(raw: string, fieldName = 'ID'): number {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ApiError(400, `Invalid ${fieldName}`);
  }
  return num;
}

export function requireNonEmptyString(
  value: unknown,
  fieldName: string,
  maxLength = 500
): string {
  if (typeof value !== 'string') {
    throw new ApiError(400, `${fieldName} is required`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new ApiError(400, `${fieldName} cannot be empty`);
  }
  if (trimmed.length > maxLength) {
    throw new ApiError(400, `${fieldName} must be at most ${maxLength} characters`);
  }
  return trimmed;
}

export function validateOptionalString(
  value: unknown,
  fieldName: string,
  maxLength = 500
): string | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    throw new ApiError(400, `${fieldName} must be text`);
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLength) {
    throw new ApiError(400, `${fieldName} must be at most ${maxLength} characters`);
  }
  return trimmed;
}

export function validateEmail(value: unknown): string {
  const email = requireNonEmptyString(value, 'Email', 255).toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(400, 'Please enter a valid email address');
  }
  return email;
}

export function validatePhone(value: unknown): string {
  const phone = requireNonEmptyString(value, 'Phone number', 30);
  if (phone.length < 7) {
    throw new ApiError(400, 'Please enter a valid phone number');
  }
  return phone;
}

export function validatePassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long');
  }
  if (value.length > 128) {
    throw new ApiError(400, 'Password is too long');
  }
  return value;
}

export function validatePrice(value: unknown): number {
  if (value === undefined || value === null || value === '') {
    throw new ApiError(400, 'Price is required');
  }
  const numeric = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(numeric) || numeric < 0) {
    throw new ApiError(400, 'Price must be a valid non-negative number');
  }
  return Math.round(numeric * 100) / 100;
}

export function validateCategory(value: unknown): Category {
  if (typeof value !== 'string' || !VALID_CATEGORIES.includes(value as Category)) {
    throw new ApiError(400, 'Invalid listing category');
  }
  return value as Category;
}

export function validateCondition(value: unknown): Condition {
  if (typeof value !== 'string' || !VALID_CONDITIONS.includes(value as Condition)) {
    throw new ApiError(400, 'Invalid item condition');
  }
  return value as Condition;
}

export function validateStatus(value: unknown): ListingStatus {
  if (typeof value !== 'string' || !VALID_STATUSES.includes(value as ListingStatus)) {
    throw new ApiError(400, 'Invalid listing status');
  }
  return value as ListingStatus;
}

export function validateReportReason(value: unknown): ReportReason {
  if (
    typeof value !== 'string' ||
    !VALID_REPORT_REASONS.includes(value as ReportReason)
  ) {
    throw new ApiError(400, 'Invalid report reason');
  }
  return value as ReportReason;
}

export function parseBooleanFlag(value: unknown): boolean {
  return value === true || value === 'true' || value === '1';
}
