'use client';

import { useQuery } from '@tanstack/react-query';
import { FileText, Users, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth.store';
import { getExams } from '@/api/exams.api';
import { listUsers as getUsers } from '@/api/admin.api';
import { QUERY_KEYS } from '@/config/constants';
import { SuperAdminDashboard } from './SuperAdminDashboard';

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  loading,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
  loading?: boolean;
}) {
  return (
    <Card>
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

export function DashboardOverview() {
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isAdmin = user?.role === 'ADMIN';
  const isExaminer = user?.role === 'EXAMINER' || isAdmin;

  // SUPER_ADMIN gets its own platform-level dashboard
  if (isSuperAdmin) return <SuperAdminDashboard />;

  const { data: examsData, isLoading: examsLoading } = useQuery({
    queryKey: [QUERY_KEYS.exams],
    queryFn: () => getExams(),
    enabled: isExaminer,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: [QUERY_KEYS.users],
    queryFn: () => getUsers(),
    enabled: isAdmin,
  });

  const publishedExams =
    examsData?.filter((e) => e.status === 'PUBLISHED').length ?? 0;
  const draftExams =
    examsData?.filter((e) => e.status === 'DRAFT').length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isExaminer && (
          <>
            <StatCard
              title="Total Exams"
              value={examsData?.length ?? 0}
              icon={FileText}
              description="All exams in your organization"
              loading={examsLoading}
            />
            <StatCard
              title="Published"
              value={publishedExams}
              icon={CheckCircle}
              description="Live and accessible to students"
              loading={examsLoading}
            />
            <StatCard
              title="Drafts"
              value={draftExams}
              icon={Clock}
              description="Not yet published"
              loading={examsLoading}
            />
          </>
        )}
        {isAdmin && (
          <StatCard
            title="Total Users"
            value={usersData?.length ?? 0}
            icon={Users}
            description="Members of your organization"
            loading={usersLoading}
          />
        )}
      </div>
    </div>
  );
}
