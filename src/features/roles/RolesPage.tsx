'use client';

import { Shield, UserCheck, GraduationCap, Cpu } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface RoleDefinition {
  role: string;
  label: string;
  icon: React.ElementType;
  color: string;
  description: string;
  permissions: string[];
}

const roles: RoleDefinition[] = [
  {
    role: 'SUPER_ADMIN',
    label: 'Super Admin',
    icon: Cpu,
    color: 'bg-purple-100 text-purple-800',
    description:
      'Platform-level administrator. Can manage all organizations, view platform-wide metrics, and bootstrap the system. Not associated with any single organization.',
    permissions: [
      'View platform metrics (orgs, users, exams, attempts)',
      'Create, update, and delete organizations',
      'View and manage users across all organizations',
      'Access all data across all tenants',
      'No access to org-scoped routes (uses /super-admin routes)',
    ],
  },
  {
    role: 'ADMIN',
    label: 'Admin',
    icon: Shield,
    color: 'bg-blue-100 text-blue-800',
    description:
      'Organization-level administrator. Manages members, settings, and has full access to exams and results within their organization.',
    permissions: [
      'Invite and remove examiners and students',
      'Update organization settings (name, logo, website, contact info)',
      'View and manage all exams in the organization',
      'Access the question bank',
      'View exam results and analytics',
      'Cannot assign the SUPER_ADMIN role',
    ],
  },
  {
    role: 'EXAMINER',
    label: 'Examiner',
    icon: UserCheck,
    color: 'bg-green-100 text-green-800',
    description:
      'Creates and manages exams within their organization. Has access to the question bank and can review student results.',
    permissions: [
      'Create, edit, and delete exams',
      'Publish and close exams',
      'Upload questions via CSV',
      'Manage the question bank',
      'View exam results and student scores',
      'Cannot manage users or organization settings',
    ],
  },
  {
    role: 'STUDENT',
    label: 'Student',
    icon: GraduationCap,
    color: 'bg-yellow-100 text-yellow-800',
    description:
      'Takes exams assigned by their organization. Can view available exams and access their own results.',
    permissions: [
      'View and start published exams',
      'Submit exam answers',
      'View own attempt results',
      'Cannot create or manage exams',
      'Cannot access other students\' results',
    ],
  },
];

export function RolesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Roles & Permissions</h1>
        <p className="text-muted-foreground">
          Overview of all platform roles and what they can do.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {roles.map(({ role, label, icon: Icon, color, description, permissions }) => (
          <Card key={role}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-3">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span>{label}</span>
                <Badge variant="outline" className="ml-auto font-mono text-xs">
                  {role}
                </Badge>
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5">
                {permissions.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 text-muted-foreground">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        Roles are assigned at registration via an invite link. Organization admins can
        manage member roles via the Users panel. SUPER_ADMIN can only be assigned directly.
      </div>
    </div>
  );
}
