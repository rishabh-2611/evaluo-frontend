import type { Metadata } from 'next';
import { OrganizationOverview } from '@/features/organizations/OrganizationOverview';

export const metadata: Metadata = { title: 'Organization Overview' };

export default async function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrganizationOverview orgId={id} />;
}
