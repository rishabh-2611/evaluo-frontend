'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, Users } from 'lucide-react';
import Link from 'next/link';

import { listOrganizationUsersPaginated, getOrganization } from '@/api/organizations.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { User, UserRole } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getInitials } from '@/lib/utils';
import { PaginationControls } from '@/components/ui/pagination';

function RoleBadge({ role }: { role: UserRole }) {
  const variants: Record<UserRole, 'default' | 'secondary' | 'outline' | 'destructive'> = {
    SUPER_ADMIN: 'destructive',
    ADMIN: 'default',
    EXAMINER: 'secondary',
    STUDENT: 'outline',
  };
  return <Badge variant={variants[role]}>{role}</Badge>;
}

interface Props {
  organizationId: string;
}

export function OrganizationUsers({ organizationId }: Props) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: org } = useQuery({
    queryKey: [QUERY_KEYS.organization, organizationId],
    queryFn: () => getOrganization(organizationId),
  });

  const { data: users, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.organizationUsers, organizationId, page, pageSize],
    queryFn: () =>
      listOrganizationUsersPaginated(organizationId, {
        page,
        page_size: pageSize,
        sort: '-createdAt',
      }),
    placeholderData: (previousData) => previousData,
  });

  const allUsers = users?.data ?? [];
  const total = users?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={ROUTES.organizations}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {org?.name ?? 'Organization'} — Users
          </h1>
          <p className="text-muted-foreground">
            Members of this organization
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Members
          </CardTitle>
          <CardDescription>
            {total} user{total !== 1 ? 's' : ''} in this organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : (
            <>
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allUsers.map((user: User) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{user.email}</TableCell>
                    <TableCell>
                      <RoleBadge role={user.role} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(user.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
                {total === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No users in this organization yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <PaginationControls
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
