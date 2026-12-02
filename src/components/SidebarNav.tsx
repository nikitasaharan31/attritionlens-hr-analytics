import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Compass,
  Download,
  FileDown,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DatasetMeta } from '../types/hr';
import { fmtNum } from '../utils/analyticsEngine';

interface SidebarNavProps {
  datasetMeta: DatasetMeta;
  filteredCount: number;
  onExportPdf: () => void;
  onOpenDictionary: () => void;
  disabled?: boolean;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'workforce-mix', label: 'Who Is Leaving', icon: Users },
  { id: 'drivers', label: 'Attrition Drivers', icon: Activity },
  { id: 'high-performers', label: 'High Performers', icon: Award },
  { id: 'story-actions', label: 'Story & Actions', icon: BarChart3 },
  { id: 'exports', label: 'Exports', icon: Download },
] as const;

export function SidebarNav({
  datasetMeta,
  filteredCount,
  onExportPdf,
  onOpenDictionary,
  disabled = false,
}: SidebarNavProps) {
  const [activeId, setActiveId] = useState<string>('overview');

  useEffect(() => {
    const updateActive = () => {
      const scrollTop = window.scrollY;
      if (scrollTop < 120) {
        setActiveId('overview');
        return;
      }
      if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 40) {
        setActiveId('exports');
        return;
      }

      let current = 'overview';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 140) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  return (
    <>
      {/* Desktop Midnight Navy Navigation Sidebar */}
      <aside
        aria-label="Primary sidebar navigation"
        className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen bg-gradient-to-b from-[#06101F]/95 via-[#08162B]/95 to-[#0B1E36]/95 border-r border-white/10"
      >
        <div className="relative h-full flex flex-col justify-between px-4 py-6 overflow-y-auto">
          {/* Subtle static ambient glow inside deep navy sidebar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full bg-teal-500/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 -right-12 w-48 h-48 rounded-full bg-sky-500/12 blur-3xl"
          />

          <div className="relative space-y-7">
            {/* Brand Header */}
            <div className="flex items-center justify-between px-2">
              <a
                href="#overview"
                onClick={() => setActiveId('overview')}
                className="inline-flex items-center gap-3 font-display text-[19px] font-bold tracking-[-0.02em] text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-400"
              >
                <span
                  aria-hidden="true"
                  className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1A3B66] to-[#0F5B66] border border-teal-400/30 shadow-[0_0_16px_rgba(20,184,166,0.22)] inline-flex items-end justify-center gap-[3px] p-1.5"
                >
                  <span className="w-[3px] h-2 bg-slate-300 rounded-[1px]" />
                  <span className="w-[3px] h-4 bg-teal-300 rounded-[1px]" />
                  <span className="w-[3px] h-2.5 bg-sky-200 rounded-[1px]" />
                </span>
                <span>AttritionLens</span>
              </a>
            </div>

            {/* Navigation Links */}
            <nav aria-label="Workspace sections" className="space-y-1">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.10em] text-slate-400/90">
                Story Workspace
              </p>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveId(item.id);
                      const target = document.getElementById(item.id);
                      if (target) {
                        const navBar = document.querySelector('nav[aria-label="Primary section navigation"]');
                        const navHeight = item.id === 'overview' ? 16 : (navBar?.getBoundingClientRect().height ?? 52) + 28;
                        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
                        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
                        window.history.replaceState(null, '', `#${item.id}`);
                      }
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-r from-[#17355C]/90 via-[#123650]/75 to-[#0D233D]/40 text-white border border-teal-400/25 shadow-[0_4px_16px_rgba(13,148,136,0.12)]'
                        : 'text-slate-300/85 border border-transparent hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-sky-400 to-teal-400"
                      />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-sky-200'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* Active Dataset Summary */}
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-teal-300/90">
                Active Dataset
              </p>
              <p className="text-[13px] font-medium text-white truncate" title={datasetMeta.name}>
                {datasetMeta.name}
              </p>
              <p className="text-[12px] text-slate-300/80 font-mono tabular-nums">
                {fmtNum(filteredCount)} / {fmtNum(datasetMeta.recordCount)} rows
              </p>
              <p className="text-[11.5px] text-slate-400">{datasetMeta.sourceType}</p>
            </div>
          </div>

          {/* Bottom Utility Actions */}
          <div className="relative pt-6 mt-6 border-t border-white/10 space-y-2.5">
            <button
              type="button"
              onClick={onExportPdf}
              disabled={disabled}
              className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 text-[13px] font-semibold text-white bg-gradient-to-r from-[#2563EB] via-[#1E5B94] to-[#0F766E] rounded-xl hover:brightness-110 active:translate-y-px disabled:opacity-45 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap cursor-pointer shadow-[0_4px_14px_rgba(15,118,110,0.32)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
            >
              <FileDown className="w-4 h-4 text-sky-100" aria-hidden="true" />
              <span>Export Story PDF</span>
            </button>

            <button
              type="button"
              onClick={onOpenDictionary}
              className="w-full inline-flex items-center justify-center gap-2 h-9 px-3.5 text-[12.5px] font-medium text-slate-200 bg-white/[0.06] border border-white/10 rounded-xl hover:bg-white/[0.11] hover:text-white transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
              <span>Data Dictionary</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Compact Midnight Navy Brand Header on Smaller Viewports (No Hamburger Hiding Navigation) */}
      <header className="lg:hidden bg-[#071120] border-b border-white/10 px-4 h-14 flex items-center justify-between gap-4">
        <a
          href="#overview"
          className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold tracking-[-0.02em] text-white whitespace-nowrap shrink-0"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-md bg-gradient-to-br from-[#1A3B66] to-[#0F5B66] border border-teal-400/30 inline-flex items-end justify-center gap-[2px] p-1"
          >
            <span className="w-[2.5px] h-1.5 bg-slate-300 rounded-[1px]" />
            <span className="w-[2.5px] h-3 bg-teal-300 rounded-[1px]" />
            <span className="w-[2.5px] h-2 bg-sky-200 rounded-[1px]" />
          </span>
          <span>AttritionLens</span>
        </a>

        <button
          type="button"
          onClick={onExportPdf}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#0F766E] rounded-lg hover:brightness-110 disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Story PDF</span>
        </button>
      </header>
    </>
  );
}
