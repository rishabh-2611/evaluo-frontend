import type { Metadata } from 'next';
import { OrganizationSettings } from '@/features/organizations/OrganizationSettings';

export const metadata: Metadata = { title: 'Organization Settings' };

export default function AdminOrgSettingsPage() {
  // No orgId — uses /admin/organization endpoint (org from JWT)
  return <OrganizationSettings />;
}
