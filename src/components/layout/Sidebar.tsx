'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  Users,
  LogOut,
  GraduationCap,
  Database,
  Building2,
  UserCheck,
  Shield,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { logout } from '@/api/auth.api';
import { ROUTES } from '@/config/constants';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const studentLinks = [
  { label: 'Dashboard', href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: 'Available Exams', href: ROUTES.availableExams, icon: BookOpen },
];

const examinerLinks = [
  { label: 'Dashboard', href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: 'Exams', href: ROUTES.exams, icon: FileText },
  { label: 'Question Bank', href: ROUTES.questionBank, icon: Database },
];

const adminLinks = [
  { label: 'Dashboard', href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: 'Exams', href: ROUTES.exams, icon: FileText },
  { label: 'Question Bank', href: ROUTES.questionBank, icon: Database },
  { label: 'Admins', href: ROUTES.admins, icon: ShieldCheck },
  { label: 'Examiners', href: ROUTES.examiners, icon: UserCheck },
  { label: 'Students', href: ROUTES.students, icon: Users },
  { label: 'Org Settings', href: ROUTES.adminOrgSettings, icon: Settings },
];

const superAdminLinks = [
  { label: 'Dashboard', href: ROUTES.dashboard, icon: LayoutDashboard },
  { label: 'Organizations', href: ROUTES.organizations, icon: Building2 },
  { label: 'All Users', href: ROUTES.users, icon: Users },
  { label: 'Roles', href: ROUTES.roles, icon: Shield },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearUser } = useAuthStore();

  const navLinks =
    user?.role === 'SUPER_ADMIN'
      ? superAdminLinks
      : user?.role === 'ADMIN'
        ? adminLinks
        : user?.role === 'EXAMINER'
          ? examinerLinks
          : studentLinks;

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // ignore server error, still clear local state
    } finally {
      clearUser();
      router.push(ROUTES.login);
    }
  }

  return (
    <aside className="flex h-screen w-64 flex-col border-r bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 px-6">
        <GraduationCap className="h-7 w-7 text-primary" />
        <span className="text-xl font-bold tracking-tight">Evaluo</span>
      </div>

      <Separator />

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 px-3 pt-4">
        {navLinks.map(({ label, href, icon: Icon }) => {
          const active =
            href === ROUTES.dashboard
              ? pathname === href
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <Separator className="mb-3" />
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
