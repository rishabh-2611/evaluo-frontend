'use client';

import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  getOrganization,
  updateOrganization,
  getAdminOrganization,
  updateAdminOrganization,
} from '@/api/organizations.api';
import type { UpdateOrganizationParams } from '@/api/organizations.api';
import { QUERY_KEYS, ROUTES } from '@/config/constants';
import { useAuthStore } from '@/store/auth.store';

interface FormValues {
  name: string;
  logo: string;
  website: string;
  contactEmail: string;
  address: string;
  contactNumber: string;
}

export function OrganizationSettings({ orgId }: { orgId?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const queryKey = isSuperAdmin
    ? [QUERY_KEYS.organization, orgId]
    : [QUERY_KEYS.adminOrganization];

  const { data: org, isLoading } = useQuery({
    queryKey,
    queryFn: () => (isSuperAdmin && orgId ? getOrganization(orgId) : getAdminOrganization()),
  });

  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: {
      name: '',
      logo: '',
      website: '',
      contactEmail: '',
      address: '',
      contactNumber: '',
    },
  });

  // Populate form when org data loads
  useEffect(() => {
    if (org) {
      reset({
        name: org.name,
        logo: org.logo ?? '',
        website: org.website ?? '',
        contactEmail: org.contactEmail ?? '',
        address: org.address ?? '',
        contactNumber: org.contactNumber ?? '',
      });
    }
  }, [org, reset]);

  const updateMutation = useMutation({
    mutationFn: (values: UpdateOrganizationParams) => {
      if (isSuperAdmin && orgId) {
        return updateOrganization(orgId, values);
      }
      return updateAdminOrganization(values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.organizations] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.platformMetrics] });
      toast.success('Organization settings saved');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Failed to save settings');
    },
  });

  const onSubmit = (values: FormValues) => {
    // Convert empty strings to null to clear the values
    const params: UpdateOrganizationParams = {
      name: values.name || undefined,
      logo: values.logo || null,
      website: values.website || null,
      contactEmail: values.contactEmail || null,
      address: values.address || null,
      contactNumber: values.contactNumber || null,
    };
    updateMutation.mutate(params);
  };

  const backHref = isSuperAdmin && orgId
    ? ROUTES.organizationDetail(orgId)
    : ROUTES.dashboard;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push(backHref)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organization Settings</h1>
          {isLoading ? (
            <Skeleton className="mt-1 h-4 w-40" />
          ) : (
            <p className="text-muted-foreground">{org?.name}</p>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* General info */}
        <Card>
          <CardHeader>
            <CardTitle>General Information</CardTitle>
            <CardDescription>
              Basic details about your organization.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Organization Name *</Label>
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    id="name"
                    {...register('name', { required: true })}
                    placeholder="Acme University"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="logo">Logo URL</Label>
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    id="logo"
                    {...register('logo')}
                    placeholder="https://example.com/logo.png"
                    type="url"
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator />

        {/* Contact details */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Details</CardTitle>
            <CardDescription>
              How people can reach your organization.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    id="website"
                    {...register('website')}
                    placeholder="https://www.example.com"
                    type="url"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email</Label>
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    id="contactEmail"
                    {...register('contactEmail')}
                    placeholder="contact@example.com"
                    type="email"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number</Label>
                {isLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Input
                    id="contactNumber"
                    {...register('contactNumber')}
                    placeholder="+1 (555) 000-0000"
                    type="tel"
                  />
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              {isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <Textarea
                  id="address"
                  {...register('address')}
                  placeholder="123 Main Street, City, State, ZIP"
                  rows={3}
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Billing notice */}
        <Card className="border-dashed">
          <CardContent className="p-4 text-sm text-muted-foreground">
            Pricing & billing configuration will be available in a future release.
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end">
          <Button type="submit" disabled={isLoading || updateMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {updateMutation.isPending ? 'Saving…' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
