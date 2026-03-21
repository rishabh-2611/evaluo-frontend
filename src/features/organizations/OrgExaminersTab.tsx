'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Trash2, UserPlus, Mail, Clock, X } from 'lucide-react';

import {
  listOrganizationUsersPaginated,
  listOrgInvitesPaginated,
  createOrgInvite,
  revokeOrgInvite,
} from '@/api/organizations.api';
import { QUERY_KEYS } from '@/config/constants';
import { User, Invite } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { PaginationControls } from '@/components/ui/pagination';
import { getInitials } from '@/lib/utils';

function InviteStatusBadge({ status }: { status: Invite['status'] }) {
  const variants: Record<Invite['status'], 'default' | 'secondary' | 'outline' | 'destructive'> = {
    PENDING: 'secondary',
    ACCEPTED: 'default',
    EXPIRED: 'outline',
    REVOKED: 'destructive',
  };
  return <Badge variant={variants[status]}>{status}</Badge>;
}

export function OrgExaminersTab({ orgId }: { orgId: string }) {
  const queryClient = useQueryClient();
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [usersPage, setUsersPage] = useState(1);
  const [invitesPage, setInvitesPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState(10);
  const [invitesPageSize, setInvitesPageSize] = useState(10);

  const { data: usersResult, isLoading: usersLoading } = useQuery({
    queryKey: [QUERY_KEYS.organizationUsers, orgId, 'EXAMINER', usersPage, usersPageSize],
    queryFn: () =>
      listOrganizationUsersPaginated(orgId, {
        page: usersPage,
        page_size: usersPageSize,
        sort: '-createdAt',
        filter: { role: 'EXAMINER' },
      }),
    placeholderData: (previousData) => previousData,
  });

  const { data: invitesResult, isLoading: invitesLoading } = useQuery({
    queryKey: [QUERY_KEYS.orgInvites, orgId, 'EXAMINER', invitesPage, invitesPageSize],
    queryFn: () =>
      listOrgInvitesPaginated(orgId, {
        page: invitesPage,
        page_size: invitesPageSize,
        sort: '-createdAt',
        filter: { role: 'EXAMINER' },
      }),
    placeholderData: (previousData) => previousData,
  });

  const inviteMutation = useMutation({
    mutationFn: (email: string) => createOrgInvite(orgId, { email, role: 'EXAMINER' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.orgInvites, orgId] });
      toast.success('Invitation sent');
      setInviteEmail('');
      setInviteOpen(false);
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? 'Failed to send invitation');
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (inviteId: string) => revokeOrgInvite(orgId, inviteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.orgInvites, orgId] });
      toast.success('Invitation revoked');
    },
    onError: () => toast.error('Failed to revoke invitation'),
  });

  const deleteUserFromOrgMutation = useMutation({
    mutationFn: async (_userId: string) => {
      // Superadmin user deletion goes through org user management
      // For now this is a no-op placeholder — implement if needed
      throw new Error('User deletion not available from this view');
    },
    onError: () => toast.error('User deletion is not available from this view'),
  });

  const users = usersResult?.data ?? [];
  const invites = invitesResult?.data ?? [];
  const usersTotal = usersResult?.pagination.total ?? 0;
  const invitesTotal = invitesResult?.pagination.total ?? 0;
  const pendingCount = invites.filter((i) => i.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Examiners</h2>
          <p className="text-sm text-muted-foreground">Manage examiners for this organization</p>
        </div>

        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Invite Examiner
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite an Examiner</DialogTitle>
              <DialogDescription>
                An invitation email will be sent with a link to create their account.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="examiner-email">Email address</Label>
              <Input
                id="examiner-email"
                type="email"
                placeholder="examiner@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                onClick={() => inviteMutation.mutate(inviteEmail)}
                disabled={!inviteEmail || inviteMutation.isPending}
              >
                <Mail className="mr-2 h-4 w-4" />
                {inviteMutation.isPending ? 'Sending…' : 'Send Invitation'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active examiners */}
      <Card>
        <CardHeader>
          <CardTitle>Active Examiners</CardTitle>
          <CardDescription>{usersTotal} examiner{usersTotal !== 1 ? 's' : ''}</CardDescription>
        </CardHeader>
        <CardContent>
          {usersLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Examiner</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="w-10 sticky right-0 bg-background z-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user: User) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.avatarUrl} alt={user.name} />
                            <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{user.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(user.createdAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="sticky right-0 bg-background">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove examiner?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently remove <strong>{user.name}</strong> from the organization.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => deleteUserFromOrgMutation.mutate(user.id)}
                              >
                                Remove
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                  {usersTotal === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No examiners yet. Invite one to get started.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginationControls
                page={usersPage}
                pageSize={usersPageSize}
                total={usersTotal}
                onPageChange={setUsersPage}
                onPageSizeChange={(nextSize) => {
                  setUsersPageSize(nextSize);
                  setUsersPage(1);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Pending invitations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending Invitations
          </CardTitle>
          <CardDescription>
            {pendingCount} pending invite{pendingCount !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invitesLoading ? (
            <Skeleton className="h-14 w-full" />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead className="w-10 sticky right-0 bg-background z-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invites.map((invite: Invite) => (
                    <TableRow key={invite.id}>
                      <TableCell className="font-medium">{invite.email}</TableCell>
                      <TableCell><InviteStatusBadge status={invite.status} /></TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(invite.expiresAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="sticky right-0 bg-background">
                        {invite.status === 'PENDING' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => revokeMutation.mutate(invite.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {invitesTotal === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No invitations yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginationControls
                page={invitesPage}
                pageSize={invitesPageSize}
                total={invitesTotal}
                onPageChange={setInvitesPage}
                onPageSizeChange={(nextSize) => {
                  setInvitesPageSize(nextSize);
                  setInvitesPage(1);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
