'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Trash2, Shield, Search } from 'lucide-react';

import { listUsersPaginated, deleteUser, updateUser } from '@/api/admin.api';
import { listAllUsersPaginated } from '@/api/organizations.api';
import { QUERY_KEYS } from '@/config/constants';
import { User, UserRole } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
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

export function UsersManagement() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.users, isSuperAdmin, page, pageSize, search, roleFilter],
    queryFn: () => {
      const params = {
        page,
        page_size: pageSize,
        sort: '-createdAt',
        search: search || undefined,
        filter: roleFilter === 'ALL' ? undefined : { role: roleFilter },
      };
      return isSuperAdmin ? listAllUsersPaginated(params) : listUsersPaginated(params);
    },
    placeholderData: (previousData) => previousData,
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      updateUser(id, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.users] });
      toast.success('Role updated');
    },
    onError: () => toast.error('Failed to update role'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.users] });
      toast.success('User removed');
    },
    onError: () => toast.error('Failed to remove user'),
  });

  const users = data?.data ?? [];
  const total = data?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {isSuperAdmin ? 'All Users' : 'Users'}
        </h1>
        <p className="text-muted-foreground">
          {isSuperAdmin ? 'All users across all organizations' : 'Manage members and their permissions'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Roles</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="EXAMINER">Examiner</SelectItem>
            <SelectItem value="STUDENT">Student</SelectItem>
            {isSuperAdmin && <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {isSuperAdmin ? 'All Members' : 'Organization Members'}
          </CardTitle>
          <CardDescription>
            {total} user{total !== 1 ? 's' : ''}{' '}
            {isSuperAdmin ? 'across all organizations' : 'in your organization'}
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
              <Table className="min-w-[900px]">
                <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  {isSuperAdmin && <TableHead>Organization</TableHead>}
                  <TableHead>Joined</TableHead>
                  {!isSuperAdmin && <TableHead className="w-10 sticky right-0 bg-background z-10" />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: User) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user.avatarUrl} alt={user.name} />
                          <AvatarFallback className="text-xs">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[220px] truncate" title={user.email}>
                      {user.email}
                    </TableCell>
                    <TableCell>
                      {isSuperAdmin ? (
                        <RoleBadge role={user.role} />
                      ) : (
                        <Select
                          defaultValue={user.role}
                          onValueChange={(role) =>
                            roleMutation.mutate({
                              id: user.id,
                              role: role as UserRole,
                            })
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="STUDENT">Student</SelectItem>
                            <SelectItem value="EXAMINER">Examiner</SelectItem>
                            <SelectItem value="ADMIN">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                    {isSuperAdmin && (
                      <TableCell className="text-muted-foreground">
                        {user.organizationName ?? user.organizationId ?? '—'}
                      </TableCell>
                    )}
                    <TableCell className="text-muted-foreground">
                      {format(new Date(user.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                    {!isSuperAdmin && (
                      <TableCell className="sticky right-0 bg-background">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove user?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently remove{' '}
                                <strong>{user.name}</strong> from your
                                organization.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => deleteMutation.mutate(user.id)}
                              >
                                Remove
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
                {total === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={isSuperAdmin ? 5 : 5}
                      className="text-center text-muted-foreground"
                    >
                      No users found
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
