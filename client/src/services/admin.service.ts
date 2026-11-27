import type {
  AdminReport,
  AdminStats,
  AdminUser,
  ApiResponse,
  Listing,
} from '../types';
import { api } from './api';

export async function getAdminStatsApi(): Promise<AdminStats> {
  const response = await api.get<ApiResponse<AdminStats>>('/admin/stats');
  return response.data.data;
}

export async function getAdminListingsApi(): Promise<Listing[]> {
  const response = await api.get<ApiResponse<Listing[]>>('/admin/listings');
  return response.data.data;
}

export async function deleteAdminListingApi(id: number): Promise<void> {
  await api.delete(`/admin/listings/${id}`);
}

export async function getAdminUsersApi(): Promise<AdminUser[]> {
  const response = await api.get<ApiResponse<AdminUser[]>>('/admin/users');
  return response.data.data;
}

export async function getAdminReportsApi(): Promise<AdminReport[]> {
  const response = await api.get<ApiResponse<AdminReport[]>>('/admin/reports');
  return response.data.data;
}

export async function dismissAdminReportApi(id: number): Promise<void> {
  await api.patch(`/admin/reports/${id}/dismiss`);
}
