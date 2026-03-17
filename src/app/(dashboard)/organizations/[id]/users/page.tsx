import { OrganizationUsers } from '@/features/organizations/OrganizationUsers';
import { AuthGuard } from '@/components/shared/AuthGuard';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OrganizationUsersPage({ params }: Props) {
  const { id } = await params;
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <OrganizationUsers organizationId={id} />
    </AuthGuard>
  );
}
