import type { Metadata } from 'next';
import { OrganizationSettings } from '@/features/organizations/OrganizationSettings';

export const metadata: Metadata = { title: 'Organization Settings' };

export default async function OrganizationSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrganizationSettings orgId={id} />;
}
