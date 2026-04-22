'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Map, LayoutDashboard, Upload, ListOrdered, Database, Settings } from 'lucide-react';
import { ToastProvider } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/upload', label: 'Upload Data', icon: Upload },
  { href: '/admin/processing', label: 'Processing Queue', icon: ListOrdered },
  { href: '/admin/parcels', label: 'Manage Parcels', icon: Database },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-bg-primary">
        {/* Sidebar */}
        <aside className="w-60 shrink-0 bg-bg-secondary border-r border-white/5 flex flex-col">
          <div className="px-5 py-5 border-b border-white/5">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-7 h-7 bg-accent-primary rounded-lg flex items-center justify-center">
                <Map size={14} className="text-white" />
              </div>
              <div>
                <div className="font-bold text-sm leading-none">BhumiMap</div>
                <div className="text-[10px] text-text-muted mt-0.5">Admin Portal</div>
              </div>
            </Link>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-0.5">
            {NAV.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-accent-primary/15 text-accent-primary'
                      : 'text-text-secondary hover:text-white hover:bg-white/5'
                  )}
                >
                  <item.icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="px-3 py-4 border-t border-white/5">
            <Link
              href="/map"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-white hover:bg-white/5 transition-colors"
            >
              <Map size={16} />
              Open Map
            </Link>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
