import axios from 'axios';
import type { Category, Condition, ListingStatus, ReportReason } from '../types';

export const CATEGORY_OPTIONS: ReadonlyArray<{ value: Category; label: string }> = [
  { value: 'BOOKS', label: 'Books' },
  { value: 'CALCULATORS', label: 'Calculators' },
  { value: 'LAB_EQUIPMENT', label: 'Lab Equipment' },
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'STATIONERY', label: 'Stationery' },
  { value: 'FURNITURE', label: 'Furniture' },
  { value: 'OTHER', label: 'Other' },
];

export const CONDITION_OPTIONS: ReadonlyArray<{ value: Condition; label: string }> = [
  { value: 'NEW', label: 'New' },
  { value: 'LIKE_NEW', label: 'Like New' },
  { value: 'GOOD', label: 'Good' },
  { value: 'FAIR', label: 'Fair' },
];

export const REPORT_REASON_OPTIONS: ReadonlyArray<{
  value: ReportReason;
  label: string;
}> = [
  { value: 'SPAM', label: 'Spam' },
  { value: 'WRONG_INFO', label: 'Wrong information' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate content' },
  { value: 'SCAM', label: 'Scam / Suspicious' },
  { value: 'OTHER', label: 'Other' },
];

export const STATUS_LABELS: Record<ListingStatus, string> = {
  AVAILABLE: 'Available',
  SOLD: 'Sold',
};

export function getCategoryLabel(category: Category): string {
  return CATEGORY_OPTIONS.find((item) => item.value === category)?.label || category;
}

export function getConditionLabel(condition: Condition): string {
  return CONDITION_OPTIONS.find((item) => item.value === condition)?.label || condition;
}

export function getReportReasonLabel(reason: ReportReason): string {
  return REPORT_REASON_OPTIONS.find((item) => item.value === reason)?.label || reason;
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong'
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Unable to connect to the server. Please try again.';
    }
    const data = error.response.data as { message?: string } | undefined;
    if (data?.message) {
      return data.message;
    }
    if (error.response.status === 403) {
      return "You don't have permission to perform this action.";
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function isSafeMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('/uploads/') || url.startsWith('/src/assets/')) {
    return true;
  }
  if (url.startsWith('blob:')) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
