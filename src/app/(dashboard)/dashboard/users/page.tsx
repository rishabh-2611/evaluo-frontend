import type { Metadata } from 'next';
import { UsersManagement } from '@/features/users/UsersManagement';

export const metadata: Metadata = { title: 'Users' };

export default function UsersPage() {
  return <UsersManagement />;
}
