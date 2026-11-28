import {
  BarChart3,
  Database,
  FileText,
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AppView, MonitoringStatus, SentimentMetrics } from '../types/sentiment';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  campaignName: string;
  metrics: SentimentMetrics;
  monitoringStatus: MonitoringStatus;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'input', label: 'Data Komentar', icon: Database },
  { id: 'classification', label: 'Analisis Sentimen', icon: BarChart3 },
  { id: 'report', label: 'Laporan', icon: FileText },
];

export function Sidebar({
  activeView,
  onSelectView,
  campaignName,
  metrics,
  monitoringStatus,
}: SidebarProps) {
  return (
    <>
      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 min-h-screen sticky top-0 h-screen justify-between">
        <div>
          <div className="px-6 py-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                <LayoutDashboard className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-display font-bold text-slate-900 text-sm leading-snug block">
                  Public Sentiment Monitoring
                </span>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-1.5" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap text-left cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-blue-50/70 hover:text-blue-700'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 space-y-3 bg-blue-50/30">
          <div>
            <p className="text-xs font-medium text-slate-500">Topik Dipantau</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5 line-clamp-2">
              {campaignName || 'Belum ditentukan'}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
            <span className="text-slate-500">Status Sesi</span>
            <span
              className={`font-medium ${
                monitoringStatus === 'ended' ? 'text-slate-700' : 'text-blue-700'
              }`}
            >
              {monitoringStatus === 'ended' ? 'Proses Diakhiri' : 'Aktif'}
            </span>
          </div>

          {metrics.total > 0 && (
            <div className="flex items-center gap-2 text-xs pt-0.5">
              {metrics.isNegativeAlert ? (
                <>
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                  <span className="text-red-700 font-semibold tabular-nums">
                    Negatif {metrics.negatifPct.toFixed(1).replace('.', ',')}% (&gt;30%)
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-blue-800 font-medium tabular-nums">
                    Pemantauan Normal ({metrics.negatifPct.toFixed(1).replace('.', ',')}%)
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Navigasi Mobile */}
      <header className="no-print lg:hidden bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white shrink-0">
              <LayoutDashboard className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-slate-900 text-sm truncate">
              Public Sentiment Monitoring
            </span>
          </div>
          {metrics.total > 0 && (
            <span
              className={`text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
                metrics.isNegativeAlert ? 'text-red-600' : 'text-blue-700'
              }`}
            >
              {metrics.isNegativeAlert ? 'Peringatan >30%' : 'Pemantauan Normal'}
            </span>
          )}
        </div>
        <nav
          className="px-2 pb-2 flex items-center gap-1 overflow-x-auto"
          aria-label="Navigasi Mobile"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>
    </>
  );
}
