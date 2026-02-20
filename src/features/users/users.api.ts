import api from '@/lib/api';
import { User, PaginatedResponse } from '@/types';

export async function getUsers(
  page = 1,
  pageSize = 20,
): Promise<PaginatedResponse<User>> {
  const { data } = await api.get<PaginatedResponse<User>>('/users', {
    params: { page, pageSize },
  });
  return data;
}

export async function getUser(id: string): Promise<User> {
  const { data } = await api.get<User>(`/users/${id}`);
  return data;
}

export async function updateUserRole(
  id: string,
  role: User['role'],
): Promise<User> {
  const { data } = await api.patch<User>(`/users/${id}/role`, { role });
  return data;
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/users/${id}`);
}
