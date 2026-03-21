'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { toast } from 'sonner';

import { register as registerUser, getInviteByToken } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { ROUTES } from '@/config/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  inviteCode: z.string().min(1, 'Invitation code is required'),
});

type FormValues = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const codeFromUrl = searchParams.get('code') ?? '';
  const setUser = useAuthStore((s) => s.setUser);

  const { data: inviteInfo } = useQuery({
    queryKey: ['inviteToken', codeFromUrl],
    queryFn: () => getInviteByToken(codeFromUrl),
    enabled: codeFromUrl.length > 0,
    retry: false,
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (codeFromUrl) setValue('inviteCode', codeFromUrl);
  }, [codeFromUrl, setValue]);

  useEffect(() => {
    if (inviteInfo?.email) setValue('email', inviteInfo.email);
  }, [inviteInfo, setValue]);

  const { mutate, isPending } = useMutation({
    mutationFn: registerUser,
    onSuccess: ({ user, token }) => {
      setUser(user, token);
      toast.success('Account created successfully!');
      router.push(ROUTES.dashboard);
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? 'Registration failed. Please try again.');
    },
  });

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="space-y-1">
        <div className="mb-2 flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold">Evaluo</span>
        </div>
        <CardTitle className="text-2xl">Create account</CardTitle>
        <CardDescription>
          {inviteInfo
            ? `You have been invited to join ${inviteInfo.organizationName} as ${inviteInfo.role.toLowerCase()}`
            : 'Enter your invitation code to get started'}
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit((v) => mutate(v))}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              placeholder="Jane Doe"
              autoComplete="name"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              readOnly={!!inviteInfo?.email}
              className={inviteInfo?.email ? 'bg-muted' : ''}
              {...register('email')}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder=""
              autoComplete="new-password"
              {...register('password')}
            />
            {errors.password && (
              <p className="text-xs text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="inviteCode">Invitation code</Label>
            <Input
              id="inviteCode"
              placeholder="Paste your invitation code"
              autoComplete="off"
              readOnly={!!codeFromUrl}
              className={codeFromUrl ? 'bg-muted' : ''}
              {...register('inviteCode')}
            />
            {errors.inviteCode && (
              <p className="text-xs text-destructive">{errors.inviteCode.message}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-3 mt-5">
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Creating account' : 'Create account'}
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href={ROUTES.login} className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}