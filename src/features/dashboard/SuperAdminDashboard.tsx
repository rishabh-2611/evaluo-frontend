'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Users,
  FileText,
  ClipboardCheck,
  Shield,
  UserCheck,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth.store';
import { getPlatformMetrics } from '@/api/organizations.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  loading,
  className,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
  loading?: boolean;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function SuperAdminDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  const { data: metrics, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.platformMetrics],
    queryFn: getPlatformMetrics,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Platform Overview</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name} — here's what's happening across the platform.
        </p>
      </div>

      {/* Primary metrics */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Platform Metrics</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Organizations"
            value={metrics?.totalOrganizations ?? 0}
            icon={Building2}
            description="Active tenant organizations"
            loading={isLoading}
          />
          <StatCard
            title="Total Users"
            value={metrics?.totalUsers ?? 0}
            icon={Users}
            description="Admins, examiners & students"
            loading={isLoading}
          />
          <StatCard
            title="Total Exams"
            value={metrics?.totalExams ?? 0}
            icon={FileText}
            description="Across all organizations"
            loading={isLoading}
          />
          <StatCard
            title="Total Attempts"
            value={metrics?.totalAttempts ?? 0}
            icon={ClipboardCheck}
            description="Exam submissions platform-wide"
            loading={isLoading}
          />
        </div>
      </div>

      {/* Users by role */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Users by Role</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard
            title="Admins"
            value={metrics?.usersByRole.ADMIN ?? 0}
            icon={Shield}
            description="Organization administrators"
            loading={isLoading}
          />
          <StatCard
            title="Examiners"
            value={metrics?.usersByRole.EXAMINER ?? 0}
            icon={UserCheck}
            description="Exam creators & managers"
            loading={isLoading}
          />
          <StatCard
            title="Students"
            value={metrics?.usersByRole.STUDENT ?? 0}
            icon={GraduationCap}
            description="Registered learners"
            loading={isLoading}
          />
        </div>
      </div>

      {/* Quick links */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card
            className="cursor-pointer transition-colors hover:border-primary"
            onClick={() => router.push(ROUTES.organizations)}
          >
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Manage Organizations</p>
                  <p className="text-xs text-muted-foreground">View, create & configure orgs</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer transition-colors hover:border-primary"
            onClick={() => router.push(ROUTES.users)}
          >
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">All Users</p>
                  <p className="text-xs text-muted-foreground">Browse every platform user</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer transition-colors hover:border-primary"
            onClick={() => router.push(ROUTES.roles)}
          >
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Roles & Permissions</p>
                  <p className="text-xs text-muted-foreground">View role capabilities</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
