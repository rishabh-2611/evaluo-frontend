import api from '@/lib/api';
import type { ApiResponse, User, InviteTokenInfo } from '@/types';

export interface RegisterParams {
  email: string;
  password: string;
  name: string;
  inviteCode: string;
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface AuthPayload {
  user: User;
  token: string;
}

/**
 * POST /auth/register
 * Creates a new account using an invitation code.
 */
export async function register(params: RegisterParams): Promise<AuthPayload> {
  const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/register', params);
  return data.data;
}

/**
 * POST /auth/login
 * Authenticates an existing user and returns a JWT token.
 */
export async function login(params: LoginParams): Promise<AuthPayload> {
  const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/login', params);
  return data.data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

/**
 * GET /auth/me
 * Returns the currently authenticated user from the JWT.
 */
export async function getMe(): Promise<User> {
  const { data } = await api.get<ApiResponse<User>>('/auth/me');
  return data.data;
}

/**
 * GET /auth/invite/:token
 * Returns the invite info (email, role, organizationName) for the given token.
 */
export async function getInviteByToken(token: string): Promise<InviteTokenInfo> {
  const { data } = await api.get<ApiResponse<InviteTokenInfo>>(`/auth/invite/${token}`);
  return data.data;
}