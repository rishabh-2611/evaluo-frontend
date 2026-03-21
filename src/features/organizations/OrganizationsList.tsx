'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Plus,
  Search,
  Users,
  FileText,
  Trash2,
  ArrowRight,
  MoreHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  listOrganizationsPaginated,
  createOrganization,
  deleteOrganization,
} from '@/api/organizations.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { PaginationControls } from '@/components/ui/pagination';

export function OrganizationsList() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.organizations, page, pageSize, search],
    queryFn: () =>
      listOrganizationsPaginated({
        page,
        page_size: pageSize,
        search: search || undefined,
        sort: '-createdAt',
      }),
    placeholderData: (previousData) => previousData,
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => createOrganization({ name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.organizations] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.platformMetrics] });
      toast.success('Organization created successfully');
      setCreateOpen(false);
      setNewOrgName('');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Failed to create organization');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteOrganization,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.organizations] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.platformMetrics] });
      toast.success('Organization deleted');
    },
    onError: () => toast.error('Failed to delete organization'),
  });

  const orgs = data?.data ?? [];
  const total = data?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>
          <p className="text-muted-foreground">
            Manage all tenant organizations on the platform.
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Organization
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Organization</DialogTitle>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (newOrgName.trim()) createMutation.mutate(newOrgName.trim());
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="org-name">Organization Name</Label>
                <Input
                  id="org-name"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="e.g. Acme University"
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!newOrgName.trim() || createMutation.isPending}
                >
                  {createMutation.isPending ? 'Creating…' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search organizations…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> Users
                  </span>
                </TableHead>
                <TableHead>
                  <span className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" /> Exams
                  </span>
                </TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[80px] sticky right-0 bg-background z-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell />
                    </TableRow>
                  ))
                : orgs.map((org) => (
                    <TableRow key={org.id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell
                        className="font-medium"
                        onClick={() => router.push(ROUTES.organizationDetail(org.id))}
                      >
                        <div className="flex items-center gap-3">
                          {org.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={org.logo}
                              alt={org.name}
                              className="h-8 w-8 rounded object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded bg-muted">
                              <Building2 className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                          <span>{org.name}</span>
                        </div>
                      </TableCell>
                      <TableCell
                        onClick={() => router.push(ROUTES.organizationDetail(org.id))}
                      >
                        <Badge variant="secondary">{org.userCount}</Badge>
                      </TableCell>
                      <TableCell
                        onClick={() => router.push(ROUTES.organizationDetail(org.id))}
                      >
                        <Badge variant="outline">{org.examCount}</Badge>
                      </TableCell>
                      <TableCell
                        className="text-muted-foreground"
                        onClick={() => router.push(ROUTES.organizationDetail(org.id))}
                      >
                        {new Date(org.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="sticky right-0 bg-background">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => router.push(ROUTES.organizationDetail(org.id))}
                            >
                              <ArrowRight className="mr-2 h-4 w-4" />
                              View Overview
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(ROUTES.organizationSettings(org.id))
                              }
                            >
                              Settings
                            </DropdownMenuItem>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem
                                  onSelect={(e) => e.preventDefault()}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete {org.name}?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently delete the organization and all
                                    associated users, exams, and data. This action cannot
                                    be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => deleteMutation.mutate(org.id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}

              {!isLoading && total === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    {search
                      ? 'No organizations match your search.'
                      : 'No organizations yet. Create one to get started.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {!isLoading ? (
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
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
