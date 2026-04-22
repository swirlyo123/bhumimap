import { StatsCards } from '@/components/admin/StatsCards';
import { ToastProvider } from '@/components/ui/Toast';

export default function AdminDashboard() {
  return (
    <ToastProvider>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
          <p className="text-text-secondary text-sm">Overview of land records database and processing status.</p>
        </div>
        <StatsCards />

        <div className="mt-8 grid grid-cols-2 gap-6">
          <div className="bg-bg-card rounded-xl border border-white/5 p-6">
            <h3 className="font-semibold mb-4 text-sm">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { href: '/admin/upload', label: 'Upload new documents', icon: '↑' },
                { href: '/admin/processing', label: 'Review processing queue', icon: '≡' },
                { href: '/admin/parcels', label: 'Browse all parcels', icon: '◫' },
                { href: '/map', label: 'Open map explorer', icon: '⊕' },
              ].map((a) => (
                <a
                  key={a.href}
                  href={a.href}
                  className="flex items-center gap-3 px-4 py-3 bg-bg-primary rounded-lg hover:bg-bg-hover transition-colors text-sm"
                >
                  <span className="text-text-muted font-data">{a.icon}</span>
                  <span className="text-text-secondary hover:text-white">{a.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="bg-bg-card rounded-xl border border-white/5 p-6">
            <h3 className="font-semibold mb-4 text-sm">Coverage Area</h3>
            <p className="text-text-secondary text-sm mb-3">Devanahalli Taluk, Bangalore Urban District</p>
            <div className="space-y-2">
              {[
                { label: 'Taluk', value: 'Devanahalli' },
                { label: 'District', value: 'Bangalore Urban' },
                { label: 'State', value: 'Karnataka' },
                { label: 'Coordinates', value: '13.2482°N, 77.7117°E' },
              ].map((r) => (
                <div key={r.label} className="flex items-center justify-between text-sm py-1">
                  <span className="text-text-muted">{r.label}</span>
                  <span className="font-data text-xs text-text-secondary">{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
