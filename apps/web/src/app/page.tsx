import Link from 'next/link';
import { Map, Upload, FileSearch, ArrowRight, Layers, Database, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-bg-primary text-white overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 glass border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent-primary rounded-lg flex items-center justify-center">
            <Map size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">BhumiMap</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/map" className="text-text-secondary hover:text-white transition-colors text-sm">
            Explore Map
          </Link>
          <Link href="/admin" className="text-text-secondary hover:text-white transition-colors text-sm">
            Admin
          </Link>
          <Link
            href="/map"
            className="bg-accent-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Open Map
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20">
        {/* Background gradient */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-accent-primary/10 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-accent-purple/8 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-accent-success/8 rounded-full blur-[100px]" />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-accent-primary/10 border border-accent-primary/20 rounded-full px-4 py-1.5 text-xs text-accent-primary font-medium mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-primary animate-pulse" />
            Devanahalli & Bangalore Urban Districts, Karnataka
          </div>

          <h1 className="text-6xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6">
            Every Land Record.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-primary via-blue-400 to-accent-purple">
              One Map.
            </span>
          </h1>

          <p className="text-xl text-text-secondary max-w-2xl mx-auto mb-12 leading-relaxed">
            Explore property records, ownership details, and survey data across Devanahalli and Bangalore —
            all on a single, intelligent interactive map.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/map"
              className="flex items-center gap-2 bg-accent-primary hover:bg-blue-600 text-white px-8 py-4 rounded-xl text-base font-semibold transition-all hover:scale-105 shadow-lg shadow-accent-primary/25"
            >
              Explore Map
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-8 py-4 rounded-xl text-base font-semibold transition-all"
            >
              <Upload size={18} />
              Upload Records
            </Link>
          </div>
        </div>

        {/* Map preview card */}
        <div className="relative z-10 mt-24 w-full max-w-5xl mx-auto">
          <div className="glass rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <div className="w-3 h-3 rounded-full bg-green-500/60" />
              <span className="text-text-muted text-xs ml-2 font-data">bhumimap.in/map</span>
            </div>
            <div className="relative h-80 bg-bg-secondary overflow-hidden">
              {/* Simulated map view */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                <svg width="100%" height="100%" viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice">
                  {/* Simulated parcels */}
                  {[
                    { x: 50, y: 60, w: 80, h: 50, color: '#4CAF50' },
                    { x: 145, y: 60, w: 60, h: 50, color: '#2196F3' },
                    { x: 220, y: 60, w: 90, h: 50, color: '#4CAF50' },
                    { x: 325, y: 60, w: 70, h: 50, color: '#FF9800' },
                    { x: 410, y: 60, w: 85, h: 50, color: '#4CAF50' },
                    { x: 510, y: 60, w: 65, h: 50, color: '#9C27B0' },
                    { x: 590, y: 60, w: 80, h: 50, color: '#4CAF50' },
                    { x: 50, y: 125, w: 70, h: 60, color: '#4CAF50' },
                    { x: 135, y: 125, w: 90, h: 60, color: '#2196F3' },
                    { x: 240, y: 125, w: 65, h: 60, color: '#4CAF50' },
                    { x: 320, y: 125, w: 100, h: 60, color: '#FF9800' },
                    { x: 435, y: 125, w: 75, h: 60, color: '#4CAF50' },
                    { x: 525, y: 125, w: 85, h: 60, color: '#4CAF50' },
                    { x: 625, y: 125, w: 60, h: 60, color: '#78909C' },
                    { x: 50, y: 200, w: 100, h: 55, color: '#2196F3' },
                    { x: 165, y: 200, w: 75, h: 55, color: '#4CAF50' },
                    { x: 255, y: 200, w: 80, h: 55, color: '#4CAF50' },
                    { x: 350, y: 200, w: 90, h: 55, color: '#FF9800' },
                    { x: 455, y: 200, w: 65, h: 55, color: '#9C27B0' },
                    { x: 535, y: 200, w: 95, h: 55, color: '#4CAF50' },
                    { x: 645, y: 200, w: 70, h: 55, color: '#2196F3' },
                  ].map((p, i) => (
                    <rect
                      key={i}
                      x={p.x}
                      y={p.y}
                      width={p.w}
                      height={p.h}
                      fill={p.color}
                      fillOpacity={0.35}
                      stroke={p.color}
                      strokeOpacity={0.6}
                      strokeWidth={1}
                    />
                  ))}
                  {/* Highlighted parcel */}
                  <rect x={320} y={125} width={100} height={60} fill="#FF9800" fillOpacity={0.6} stroke="#FF9800" strokeWidth={2} />
                </svg>

                {/* Overlay panel preview */}
                <div className="absolute right-4 top-4 bottom-4 w-64 glass rounded-xl border border-white/10 p-4 flex flex-col gap-3">
                  <div className="text-xs text-text-muted font-data">SURVEY NO.</div>
                  <div className="text-xl font-bold font-data text-accent-warning">45/2A</div>
                  <div className="text-xs text-text-muted">Vijayapura Village</div>
                  <div className="h-px bg-white/5 my-1" />
                  <div>
                    <div className="text-xs text-text-muted mb-1">OWNER</div>
                    <div className="text-sm font-medium">Ramesh Gowda</div>
                    <div className="text-xs text-text-muted">S/o Krishnappa Gowda</div>
                  </div>
                  <div>
                    <div className="text-xs text-text-muted mb-1">AREA</div>
                    <div className="font-data text-sm">2.4 acres · 96 guntas</div>
                  </div>
                  <div className="mt-auto flex gap-2">
                    <div className="px-2 py-1 rounded bg-land-commercial/20 text-xs text-land-commercial font-medium">Commercial</div>
                    <div className="px-2 py-1 rounded bg-accent-success/20 text-xs text-accent-success font-medium">Verified</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Built for serious property research</h2>
            <p className="text-text-secondary max-w-xl mx-auto">
              Professional-grade land intelligence tools, built for Karnataka's cadastral data.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Layers,
                title: 'Click Any Plot',
                description:
                  'Every land parcel rendered as an interactive vector layer. Click to instantly surface ownership records, area details, and complete survey data.',
                color: 'text-accent-primary',
                bg: 'bg-accent-primary/10',
              },
              {
                icon: Zap,
                title: 'AI-Powered Extraction',
                description:
                  'Upload RTC records, mutation registers, or scanned documents. Claude AI extracts, structures, and indexes every field automatically.',
                color: 'text-accent-warning',
                bg: 'bg-accent-warning/10',
              },
              {
                icon: Database,
                title: 'Complete Records',
                description:
                  'Ownership history, mutation timelines, encumbrance details, guidance values — every field from Karnataka land records, searchable and linked.',
                color: 'text-accent-success',
                bg: 'bg-accent-success/10',
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-bg-panel border border-white/5 rounded-2xl p-8 hover:border-white/10 transition-colors"
              >
                <div className={`w-12 h-12 ${f.bg} rounded-xl flex items-center justify-center mb-6`}>
                  <f.icon size={22} className={f.color} />
                </div>
                <h3 className="text-lg font-semibold mb-3">{f.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-white/5">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Start exploring Devanahalli</h2>
          <p className="text-text-secondary mb-10">
            50+ parcels pre-loaded. Search by survey number, owner name, or click any plot on the map.
          </p>
          <Link
            href="/map"
            className="inline-flex items-center gap-2 bg-accent-primary hover:bg-blue-600 text-white px-10 py-4 rounded-xl text-base font-semibold transition-all hover:scale-105 shadow-lg shadow-accent-primary/25"
          >
            Open Map Explorer
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-accent-primary rounded flex items-center justify-center">
              <Map size={12} className="text-white" />
            </div>
            <span className="font-semibold text-sm">BhumiMap</span>
          </div>
          <p className="text-text-muted text-xs">
            Karnataka land records intelligence platform
          </p>
        </div>
      </footer>
    </div>
  );
}
