import api from '@/lib/api';
import type { ApiResponse, ListQueryParams, ListResult, PaginatedApiResponse, User, UserRole } from '@/types';
import { toListQueryParams } from './list-query';

// ── Request types ────────────────────────────────────────────────────────────

export interface UpdateUserParams {
  name?: string;
  role?: UserRole;
}

export type ListUsersParams = ListQueryParams;

// ── API functions ────────────────────────────────────────────────────────────

/**
 * GET /admin/users
 * Returns all users in the admin's organization.
 * Role: ADMIN
 */
export async function listUsers(): Promise<User[]> {
  const { data } = await api.get<ApiResponse<User[]>>('/admin/users');
  return data.data;
}

export async function listUsersPaginated(params: ListUsersParams): Promise<ListResult<User>> {
  const { data } = await api.get<PaginatedApiResponse<User>>('/admin/users', {
    params: toListQueryParams(params),
  });
  return { data: data.data, pagination: data.pagination };
}

/**
 * PATCH /admin/users/:id
 * Updates the name and/or role of a user.
 * Role: ADMIN
 */
export async function updateUser(userId: string, params: UpdateUserParams): Promise<User> {
  const { data } = await api.patch<ApiResponse<User>>(`/admin/users/${userId}`, params);
  return data.data;
}

/**
 * DELETE /admin/users/:id
 * Removes a user from the organization. An admin cannot delete themselves.
 * Role: ADMIN
 */
export async function deleteUser(userId: string): Promise<void> {
  await api.delete(`/admin/users/${userId}`);
}
