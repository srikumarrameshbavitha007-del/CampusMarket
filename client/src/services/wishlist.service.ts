import type { ApiResponse, WishlistItem } from '../types';
import { api } from './api';

export async function getWishlistApi(): Promise<WishlistItem[]> {
  const response = await api.get<ApiResponse<WishlistItem[]>>('/wishlist');
  return response.data.data;
}

export async function getWishlistIdsApi(): Promise<{ ids: number[]; count: number }> {
  const response =
    await api.get<ApiResponse<{ ids: number[]; count: number }>>('/wishlist/ids');
  return response.data.data;
}

export async function saveListingApi(listingId: number): Promise<void> {
  await api.post(`/wishlist/${listingId}`);
}

export async function unsaveListingApi(listingId: number): Promise<void> {
  await api.delete(`/wishlist/${listingId}`);
}
