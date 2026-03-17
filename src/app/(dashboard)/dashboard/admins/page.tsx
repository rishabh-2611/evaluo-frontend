import { AdminsManagement } from '@/features/users/AdminsManagement';
import { AuthGuard } from '@/components/shared/AuthGuard';

export default function AdminsPage() {
  return (
    <AuthGuard allowedRoles={['ADMIN']}>
      <AdminsManagement />
    </AuthGuard>
  );
}
