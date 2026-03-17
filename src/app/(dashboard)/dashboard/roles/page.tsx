import type { Metadata } from 'next';
import { RolesPage } from '@/features/roles/RolesPage';

export const metadata: Metadata = { title: 'Roles & Permissions' };

export default function RolesAndPermissionsPage() {
  return <RolesPage />;
}
