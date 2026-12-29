'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Megaphone,
  Settings,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Products & Stock', href: '/admin/products', icon: Package },
  { label: 'Orders & Custom Art', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Marketing & SEO', href: '/admin/marketing', icon: Megaphone },
  { label: 'Store Settings', href: '/admin/settings', icon: Settings },
];

interface AdminShellProps {
  adminEmail: string;
  adminRole: string;
  children: React.ReactNode;
}

export function AdminShell({ adminEmail, adminRole, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#141413] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#141413] text-[#FAF8F5] border-r border-white/10 shrink-0">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#FAF8F5]">
              <span className="h-3.5 w-3.5 border border-[#F59E0B] rounded-[2px]" />
            </span>
            <div className="leading-none">
              <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold block">
                KalaFrame
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#F59E0B]">
                Admin Studio
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#B45309] text-white'
                    : 'text-[#FAF8F5]/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="rounded-lg bg-white/5 px-3 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-[#FDE68A] font-medium mb-0.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="uppercase tracking-wider">{adminRole}</span>
            </div>
            <p className="text-[#FAF8F5]/70 truncate">{adminEmail}</p>
          </div>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 w-full rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#FAF8F5]/80 hover:bg-white/10 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Storefront
          </Link>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-[#141413] text-[#FAF8F5] px-4 py-3 flex items-center justify-between border-b border-white/10">
          <Link href="/admin" className="font-[family-name:var(--font-space-grotesk)] font-bold">
            KalaFrame Admin
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg hover:bg-white/10"
            aria-label="Toggle admin menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="lg:hidden bg-[#141413] text-[#FAF8F5] px-4 py-3 space-y-1 border-b border-white/10">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium',
                    active ? 'bg-[#B45309] text-white' : 'text-[#FAF8F5]/80'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}

        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
