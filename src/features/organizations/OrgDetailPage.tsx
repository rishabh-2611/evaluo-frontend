'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { OrganizationOverview } from './OrganizationOverview';
import { OrganizationSettings } from './OrganizationSettings';
import { OrgAdminsTab } from './OrgAdminsTab';
import { OrgExaminersTab } from './OrgExaminersTab';
import { OrgStudentsTab } from './OrgStudentsTab';

type Tab = 'overview' | 'admins' | 'examiners' | 'students' | 'settings';

const TABS: { value: Tab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'admins', label: 'Admins' },
  { value: 'examiners', label: 'Examiners' },
  { value: 'students', label: 'Students' },
  { value: 'settings', label: 'Settings' },
];

const VALID_TABS = new Set<Tab>(['overview', 'admins', 'examiners', 'students', 'settings']);

export function OrgDetailPage({ orgId }: { orgId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawTab = searchParams.get('tab') as Tab | null;
  const activeTab: Tab = rawTab && VALID_TABS.has(rawTab) ? rawTab : 'overview';

  function handleTabChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', value);
    router.replace(`?${params.toString()}`);
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
      <TabsList className="w-full justify-start">
        {TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="overview">
        <OrganizationOverview orgId={orgId} />
      </TabsContent>

      <TabsContent value="admins">
        <OrgAdminsTab orgId={orgId} />
      </TabsContent>

      <TabsContent value="examiners">
        <OrgExaminersTab orgId={orgId} />
      </TabsContent>

      <TabsContent value="students">
        <OrgStudentsTab orgId={orgId} />
      </TabsContent>

      <TabsContent value="settings">
        <OrganizationSettings orgId={orgId} />
      </TabsContent>
    </Tabs>
  );
}
