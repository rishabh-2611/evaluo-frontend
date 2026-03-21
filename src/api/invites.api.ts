import api from '@/lib/api';
import type { ApiResponse, Invite, ListQueryParams, ListResult, PaginatedApiResponse } from '@/types';
import { toListQueryParams } from './list-query';

export interface CreateInviteParams {
  email: string;
  role: 'EXAMINER' | 'STUDENT';
}

/**
 * GET /admin/invites
 * Lists all invites for the current admin's organization.
 * Role: ADMIN
 */
export async function listInvites(): Promise<Invite[]> {
  const { data } = await api.get<ApiResponse<Invite[]>>('/admin/invites');
  return data.data;
}

export async function listInvitesPaginated(params: ListQueryParams): Promise<ListResult<Invite>> {
  const { data } = await api.get<PaginatedApiResponse<Invite>>('/admin/invites', {
    params: toListQueryParams(params),
  });
  return { data: data.data, pagination: data.pagination };
}

/**
 * POST /admin/invites
 * Sends an invitation email to the given address with the specified role.
 * Role: ADMIN
 */
export async function createInvite(params: CreateInviteParams): Promise<Invite> {
  const { data } = await api.post<ApiResponse<Invite>>('/admin/invites', params);
  return data.data;
}

/**
 * DELETE /admin/invites/:id
 * Revokes a pending invitation.
 * Role: ADMIN
 */
export async function revokeInvite(id: string): Promise<void> {
  await api.delete(`/admin/invites/${id}`);
}
