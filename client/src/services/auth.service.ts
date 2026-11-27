import type { ApiResponse, User } from '../types';
import { api } from './api';

interface AuthPayload {
  user: User;
  token: string;
}

function assertAuthPayload(payload: AuthPayload | undefined): AuthPayload {
  if (!payload || !payload.user || typeof payload.user.id !== 'number' || !payload.token) {
    throw new Error('Unexpected authentication response from server.');
  }
  return payload;
}

function assertUserPayload(user: User | undefined): User {
  if (!user || typeof user.id !== 'number') {
    throw new Error('Unexpected user profile response from server.');
  }
  return user;
}

export async function registerApi(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthPayload> {
  const response = await api.post<ApiResponse<AuthPayload>>('/auth/register', payload);
  return assertAuthPayload(response.data?.data);
}

export async function loginApi(payload: {
  email: string;
  password: string;
}): Promise<AuthPayload> {
  const response = await api.post<ApiResponse<AuthPayload>>('/auth/login', payload);
  return assertAuthPayload(response.data?.data);
}

export async function logoutApi(): Promise<void> {
  await api.post('/auth/logout');
}

export async function getMeApi(): Promise<User> {
  const response = await api.get<ApiResponse<User>>('/auth/me');
  return assertUserPayload(response.data?.data);
}

export async function updateProfileApi(payload: {
  name: string;
  phone: string;
}): Promise<User> {
  const response = await api.put<ApiResponse<User>>('/auth/profile', payload);
  return assertUserPayload(response.data?.data);
}
