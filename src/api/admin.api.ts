import api from '@/lib/api';
import type { ApiResponse, User, UserRole } from '@/types';

// ── Request types ────────────────────────────────────────────────────────────

export interface UpdateUserParams {
  name?: string;
  role?: UserRole;
}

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
