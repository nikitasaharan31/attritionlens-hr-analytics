import { AlertCircle, BookOpen, Download, RotateCcw, Upload } from 'lucide-react';
import { ChangeEvent, useRef } from 'react';
import { DatasetMeta } from '../types/hr';
import { fmtNum } from '../utils/analyticsEngine';

interface WorkspaceBarProps {
  datasetMeta: DatasetMeta;
  filteredCount: number;
  uploadError: string | null;
  onDismissError: () => void;
  onUploadFile: (file: File) => void;
  onResetDefault: () => void;
  onExportCsv: () => void;
  onOpenDictionary: () => void;
}

export function WorkspaceBar({
  datasetMeta,
  filteredCount,
  uploadError,
  onDismissError,
  onUploadFile,
  onResetDefault,
  onExportCsv,
  onOpenDictionary,
}: WorkspaceBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
      e.target.value = '';
    }
  };

  return (
    <section id="overview" className="scroll-mt-16">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071324] via-[#0D2240] to-[#0F3249] text-white p-6 sm:p-8 border border-[#1E3B5E]/70 shadow-[0_14px_34px_rgba(7,17,32,0.18)]">
        {/* Restrained ambient lighting & subtle flowing SVG light curves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-8 w-80 h-80 rounded-full bg-teal-400/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-blue-500/14 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 900 260"
          fill="none"
          className="pointer-events-none absolute right-0 top-0 h-full w-auto opacity-30"
        >
          <path
            d="M320 260C430 165 565 180 715 95C800 47 855 18 900 0"
            stroke="url(#heroCurveA)"
            strokeWidth="1.5"
          />
          <path
            d="M420 260C545 190 660 205 900 72"
            stroke="url(#heroCurveB)"
            strokeWidth="1.25"
          />
          <defs>
            <linearGradient id="heroCurveA" x1="320" y1="260" x2="900" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="0.55" stopColor="#2DD4BF" stopOpacity="0.65" />
              <stop offset="1" stopColor="#60A5FA" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="heroCurveB" x1="420" y1="260" x2="900" y2="72" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2563EB" stopOpacity="0" />
              <stop offset="0.6" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="1" stopColor="#2DD4BF" stopOpacity="0.15" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6">
          <div className="space-y-2.5 min-w-0 max-w-3xl">
            <p className="text-[12px] font-semibold tracking-[0.10em] uppercase text-teal-300">
              HR Attrition Story Desk · Executive Briefing
            </p>
            <h1
              className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.02em] leading-[1.15] text-white"
              style={{ textWrap: 'balance' }}
            >
              Workforce Attrition &amp; Retention Decision Brief
            </h1>
            <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed text-slate-200/90 max-w-2xl">
              Executive workforce intelligence translating separation patterns across cohorts, tenure, and experience factors into prioritised retention action.
            </p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-slate-300 pt-1.5">
              <span className="font-semibold text-white">{datasetMeta.sourceType}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-medium text-sky-100">{datasetMeta.name}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>Sheet: {datasetMeta.sheetName}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-mono tabular-nums font-semibold text-teal-300">
                {fmtNum(filteredCount)} of {fmtNum(datasetMeta.recordCount)} records active
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>Loaded {datasetMeta.loadedAt}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload Excel or CSV employee dataset"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 h-10 px-4 text-[13px] font-semibold text-[#0B172A] bg-white rounded-xl hover:bg-sky-50 active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
            >
              <Upload className="w-4 h-4 text-[#1E5B94]" aria-hidden="true" />
              <span>Upload Excel / CSV</span>
            </button>

            <button
              type="button"
              onClick={onResetDefault}
              disabled={datasetMeta.isDefault}
              title={
                datasetMeta.isDefault
                  ? 'Currently using the built-in default dataset'
                  : 'Restore built-in HR_Attrition_Dataset.xlsx'
              }
              className="inline-flex items-center gap-2 h-10 px-3.5 text-[13px] font-medium text-slate-100 bg-white/10 border border-white/18 rounded-xl hover:bg-white/18 disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset to Default</span>
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              disabled={filteredCount === 0}
              className="inline-flex items-center gap-2 h-10 px-3.5 text-[13px] font-medium text-slate-100 bg-white/10 border border-white/18 rounded-xl hover:bg-white/18 disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download CSV</span>
            </button>

            <button
              type="button"
              onClick={onOpenDictionary}
              className="inline-flex items-center gap-2 h-10 px-3.5 text-[13px] font-medium text-teal-100 bg-teal-500/15 border border-teal-400/30 rounded-xl hover:bg-teal-500/25 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
            >
              <BookOpen className="w-4 h-4 text-teal-300" aria-hidden="true" />
              <span>Data Dictionary</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="relative mt-5 flex items-start justify-between gap-4 p-4 rounded-xl bg-red-950/75 border border-red-400/40 text-sm text-red-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-300 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-white">Dataset Validation Error</p>
                <p className="text-[13px] text-red-100/90 mt-0.5">{uploadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              className="text-xs font-semibold text-red-200 hover:text-white underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
