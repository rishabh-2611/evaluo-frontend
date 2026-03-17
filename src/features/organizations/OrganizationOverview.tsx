'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Settings,
  Users,
  FileText,
  ClipboardCheck,
  Shield,
  UserCheck,
  GraduationCap,
  Globe,
  Mail,
  Phone,
  MapPin,
  Building2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { getOrganization } from '@/api/organizations.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { useAuthStore } from '@/store/auth.store';
import { getAdminOrganization } from '@/api/organizations.api';

function StatCard({
  title,
  value,
  icon: Icon,
  loading,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? <Skeleton className="h-8 w-16" /> : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

export function OrganizationOverview({ orgId }: { orgId: string }) {
  const router = useRouter();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const { data: org, isLoading } = useQuery({
    queryKey: isSuperAdmin
      ? [QUERY_KEYS.organization, orgId]
      : [QUERY_KEYS.adminOrganization],
    queryFn: () => (isSuperAdmin ? getOrganization(orgId) : getAdminOrganization()),
  });

  const settingsHref = isSuperAdmin
    ? ROUTES.organizationSettings(orgId)
    : ROUTES.adminOrgSettings;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {isSuperAdmin && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push(ROUTES.organizations)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          ) : (
            <div className="flex items-center gap-4">
              {org?.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={org.logo}
                  alt={org.name}
                  className="h-16 w-16 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                  <Building2 className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold tracking-tight">{org?.name}</h1>
                <p className="text-sm text-muted-foreground">
                  Created {org ? new Date(org.createdAt).toLocaleDateString() : ''}
                </p>
              </div>
            </div>
          )}
        </div>

        <Button onClick={() => router.push(settingsHref)}>
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </Button>
      </div>

      {/* Contact info row */}
      {!isLoading && (org?.website || org?.contactEmail || org?.contactNumber || org?.address) && (
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          {org?.website && (
            <a
              href={org.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-foreground"
            >
              <Globe className="h-4 w-4" />
              {org.website.replace(/^https?:\/\//, '')}
            </a>
          )}
          {org?.contactEmail && (
            <span className="flex items-center gap-1.5">
              <Mail className="h-4 w-4" />
              {org.contactEmail}
            </span>
          )}
          {org?.contactNumber && (
            <span className="flex items-center gap-1.5">
              <Phone className="h-4 w-4" />
              {org.contactNumber}
            </span>
          )}
          {org?.address && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {org.address}
            </span>
          )}
        </div>
      )}

      <Separator />

      {/* Stats: overview */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard title="Total Users" value={org?.userCount ?? 0} icon={Users} loading={isLoading} />
          <StatCard title="Total Exams" value={org?.examCount ?? 0} icon={FileText} loading={isLoading} />
          <StatCard title="Total Attempts" value={org?.attemptCount ?? 0} icon={ClipboardCheck} loading={isLoading} />
        </div>
      </div>

      {/* Users by role */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Users by Role</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Admins"
            value={org?.usersByRole.ADMIN ?? 0}
            icon={Shield}
            loading={isLoading}
          />
          <StatCard
            title="Examiners"
            value={org?.usersByRole.EXAMINER ?? 0}
            icon={UserCheck}
            loading={isLoading}
          />
          <StatCard
            title="Students"
            value={org?.usersByRole.STUDENT ?? 0}
            icon={GraduationCap}
            loading={isLoading}
          />
        </div>
      </div>

      {/* Exams by status */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Exams by Status</h2>
        {isLoading ? (
          <div className="flex gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-32" />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Card className="min-w-[120px]">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{org?.examsByStatus.DRAFT ?? 0}</div>
                <Badge variant="secondary" className="mt-1">Draft</Badge>
              </CardContent>
            </Card>
            <Card className="min-w-[120px]">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{org?.examsByStatus.PUBLISHED ?? 0}</div>
                <Badge className="mt-1 bg-green-100 text-green-800 hover:bg-green-100">Published</Badge>
              </CardContent>
            </Card>
            <Card className="min-w-[120px]">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{org?.examsByStatus.CLOSED ?? 0}</div>
                <Badge variant="outline" className="mt-1">Closed</Badge>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
