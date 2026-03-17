import { OrganizationsManagement } from '@/features/organizations/OrganizationsManagement';
import { AuthGuard } from '@/components/shared/AuthGuard';

export default function OrganizationsPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <OrganizationsManagement />
    </AuthGuard>
  );
}
