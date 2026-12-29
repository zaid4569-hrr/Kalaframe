import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { requireAdmin, AuthError } from '@/lib/security/auth-guard';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = {
  title: 'Admin Studio | KalaFrame',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (err) {
    if (err instanceof AuthError && err.status === 401) {
      redirect('/login?next=/admin');
    }

    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-[#E6E0D4] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#141413] mb-2">
            Admin Access Required
          </h1>
          <p className="text-sm text-[#5C5A55] mb-6">
            {err instanceof AuthError && err.status === 503
              ? 'Authentication service is not configured yet. Configure Supabase Auth and assign an active admin_roles entry to access the studio.'
              : 'Your account does not have active admin_roles permissions to view the KalaFrame Admin Studio.'}
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/login?next=/admin"
              className="rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white hover:bg-[#2C2B29] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-[#E6E0D4] px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShell
      adminEmail={admin.email ?? 'admin@kalaframe.in'}
      adminRole={admin.role}
    >
      {children}
    </AdminShell>
  );
}
