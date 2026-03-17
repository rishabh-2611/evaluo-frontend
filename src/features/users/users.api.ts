// Delegate to the shared admin API layer (all user management is under /admin/users).
import { listUsers, updateUser, deleteUser as adminDeleteUser } from '@/api/admin.api';
import type { User, UserRole } from '@/types';

/** GET /admin/users – returns every user in the caller's organization. */
export async function getUsers(): Promise<User[]> {
  return listUsers();
}

/** PATCH /admin/users/:id – updates the user's role. */
export async function updateUserRole(id: string, role: UserRole): Promise<User> {
  return updateUser(id, { role });
}

/** DELETE /admin/users/:id */
export { adminDeleteUser as deleteUser };
