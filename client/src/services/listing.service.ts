import type {
  ApiResponse,
  Listing,
  ListingDetails,
  ListingFilters,
  ListingStatus,
  MarketplaceHighlights,
} from '../types';
import { api } from './api';

export async function getListingsApi(filters: ListingFilters): Promise<Listing[]> {
  const params: Record<string, string> = {};
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.category && filters.category !== 'ALL') params.category = filters.category;
  if (filters.condition && filters.condition !== 'ALL') {
    params.condition = filters.condition;
  }
  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    params.minPrice = filters.minPrice;
  }
  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    params.maxPrice = filters.maxPrice;
  }
  if (filters.status && filters.status !== 'ALL') params.status = filters.status;
  if (filters.sort) params.sort = filters.sort;

  const response = await api.get<ApiResponse<Listing[]>>('/listings', { params });
  return response.data.data;
}

export async function getMarketplaceHighlightsApi(): Promise<MarketplaceHighlights> {
  const response =
    await api.get<ApiResponse<MarketplaceHighlights>>('/listings/highlights');
  return response.data.data;
}

export async function getMyListingsApi(status?: string): Promise<Listing[]> {
  const params: Record<string, string> = {};
  if (status && status !== 'ALL') params.status = status;

  const response = await api.get<ApiResponse<Listing[]>>('/listings/my', { params });
  return response.data.data;
}

function assertListingPayload<T extends Listing>(
  payload: T | undefined,
  fallbackMessage: string
): T {
  if (!payload || typeof payload.id !== 'number') {
    throw new Error(fallbackMessage);
  }
  return payload;
}

export async function getListingByIdApi(id: number): Promise<ListingDetails> {
  const response = await api.get<ApiResponse<ListingDetails>>(`/listings/${id}`);
  return assertListingPayload(response.data?.data, 'Invalid listing response from server.');
}

export async function createListingApi(formData: FormData): Promise<Listing> {
  const response = await api.post<ApiResponse<Listing>>('/listings', formData);
  return assertListingPayload(
    response.data?.data,
    'Listing could not be confirmed from the server response.'
  );
}

export async function updateListingApi(id: number, formData: FormData): Promise<Listing> {
  const response = await api.put<ApiResponse<Listing>>(`/listings/${id}`, formData);
  return assertListingPayload(
    response.data?.data,
    'Updated listing could not be confirmed from the server response.'
  );
}

export async function updateListingStatusApi(
  id: number,
  status: ListingStatus
): Promise<Listing> {
  const response = await api.patch<ApiResponse<Listing>>(`/listings/${id}/status`, {
    status,
  });
  return assertListingPayload(
    response.data?.data,
    'Updated listing status could not be confirmed from the server response.'
  );
}

export async function deleteListingApi(id: number): Promise<void> {
  await api.delete(`/listings/${id}`);
}
