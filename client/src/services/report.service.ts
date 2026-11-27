import type { ApiResponse, ReportReason } from '../types';
import { api } from './api';

export async function submitReportApi(payload: {
  listingId: number;
  reason: ReportReason;
  details?: string;
}): Promise<{ message: string }> {
  const response = await api.post<ApiResponse<unknown>>('/reports', payload);
  return { message: response.data.message };
}
