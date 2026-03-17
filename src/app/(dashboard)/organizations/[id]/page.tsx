import { Suspense } from 'react';
import { OrgDetailPage } from '@/features/organizations/OrgDetailPage';
import { AuthGuard } from '@/components/shared/AuthGuard';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OrganizationDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <Suspense>
        <OrgDetailPage orgId={id} />
      </Suspense>
    </AuthGuard>
  );
}
