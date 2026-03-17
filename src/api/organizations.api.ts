import api from '@/lib/api';
import type { ApiResponse, Organization, OrganizationDetail, PlatformMetrics, User, Invite } from '@/types';

// ── Request types ────────────────────────────────────────────────────────────

export interface CreateOrganizationParams {
  name: string;
  logo?: string;
  website?: string;
  contactEmail?: string;
  address?: string;
  contactNumber?: string;
}

export interface UpdateOrganizationParams {
  name?: string;
  logo?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  address?: string | null;
  contactNumber?: string | null;
}

// ── API functions ────────────────────────────────────────────────────────────

/**
 * GET /super-admin/metrics
 * Returns platform-level metrics.
 * Role: SUPER_ADMIN
 */
export async function getPlatformMetrics(): Promise<PlatformMetrics> {
  const { data } = await api.get<ApiResponse<PlatformMetrics>>('/super-admin/metrics');
  return data.data;
}

/**
 * GET /super-admin/organizations
 * Returns all organizations.
 * Role: SUPER_ADMIN
 */
export async function listOrganizations(): Promise<Organization[]> {
  const { data } = await api.get<ApiResponse<Organization[]>>('/super-admin/organizations');
  return data.data;
}

/**
 * GET /super-admin/organizations/:id
 * Returns a single organization with full stats.
 * Role: SUPER_ADMIN
 */
export async function getOrganization(id: string): Promise<OrganizationDetail> {
  const { data } = await api.get<ApiResponse<OrganizationDetail>>(`/super-admin/organizations/${id}`);
  return data.data;
}

/**
 * POST /super-admin/organizations
 * Creates a new organization.
 * Role: SUPER_ADMIN
 */
export async function createOrganization(params: CreateOrganizationParams): Promise<Organization> {
  const { data } = await api.post<ApiResponse<Organization>>('/super-admin/organizations', params);
  return data.data;
}

/**
 * PATCH /super-admin/organizations/:id
 * Updates an organization's details.
 * Role: SUPER_ADMIN
 */
export async function updateOrganization(id: string, params: UpdateOrganizationParams): Promise<Organization> {
  const { data } = await api.patch<ApiResponse<Organization>>(`/super-admin/organizations/${id}`, params);
  return data.data;
}

/**
 * DELETE /super-admin/organizations/:id
 * Deletes an organization and all its data.
 * Role: SUPER_ADMIN
 */
export async function deleteOrganization(id: string): Promise<void> {
  await api.delete(`/super-admin/organizations/${id}`);
}

/**
 * GET /super-admin/organizations/:id/users
 * Returns all users in a specific organization.
 * Role: SUPER_ADMIN
 */
export async function listOrganizationUsers(organizationId: string): Promise<User[]> {
  const { data } = await api.get<ApiResponse<User[]>>(`/super-admin/organizations/${organizationId}/users`);
  return data.data;
}

/**
 * GET /super-admin/users
 * Returns all users across all organizations.
 * Role: SUPER_ADMIN
 */
export async function listAllUsers(): Promise<User[]> {
  const { data } = await api.get<ApiResponse<User[]>>('/super-admin/users');
  return data.data;
}

/**
 * GET /admin/organization
 * Returns the authenticated admin's organization with full stats.
 * Role: ADMIN
 */
export async function getAdminOrganization(): Promise<OrganizationDetail> {
  const { data } = await api.get<ApiResponse<OrganizationDetail>>('/admin/organization');
  return data.data;
}

/**
 * PATCH /admin/organization
 * Updates the authenticated admin's organization settings.
 * Role: ADMIN
 */
export async function updateAdminOrganization(params: UpdateOrganizationParams): Promise<Organization> {
  const { data } = await api.patch<ApiResponse<Organization>>('/admin/organization', params);
  return data.data;
}

// ── Org-scoped invite management (SUPER_ADMIN) ───────────────────────────────

export interface CreateOrgInviteParams {
  email: string;
  role: 'ADMIN' | 'EXAMINER' | 'STUDENT';
}

/**
 * GET /super-admin/organizations/:id/invites
 * Lists all invites for a specific organization.
 * Role: SUPER_ADMIN
 */
export async function listOrgInvites(orgId: string): Promise<Invite[]> {
  const { data } = await api.get<ApiResponse<Invite[]>>(`/super-admin/organizations/${orgId}/invites`);
  return data.data;
}

/**
 * POST /super-admin/organizations/:id/invites
 * Creates an invite for a specific organization (ADMIN, EXAMINER, or STUDENT).
 * Role: SUPER_ADMIN
 */
export async function createOrgInvite(orgId: string, params: CreateOrgInviteParams): Promise<Invite> {
  const { data } = await api.post<ApiResponse<Invite>>(`/super-admin/organizations/${orgId}/invites`, params);
  return data.data;
}

/**
 * DELETE /super-admin/organizations/:id/invites/:inviteId
 * Revokes a pending invite for a specific organization.
 * Role: SUPER_ADMIN
 */
export async function revokeOrgInvite(orgId: string, inviteId: string): Promise<void> {
  await api.delete(`/super-admin/organizations/${orgId}/invites/${inviteId}`);
}
