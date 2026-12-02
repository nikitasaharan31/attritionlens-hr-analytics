import { FileSpreadsheet, FileText, ShieldCheck, Table } from 'lucide-react';
import { AnalyticsSummary, DatasetMeta, FilterState } from '../types/hr';
import { fmtNum } from '../utils/analyticsEngine';
import { formatActiveFiltersText } from '../utils/exportUtils';

interface ExportAndMethodologySectionProps {
  analytics: AnalyticsSummary;
  datasetMeta: DatasetMeta;
  filters: FilterState;
  onExportCsv: () => void;
  onExportPdf: () => void;
  onExportExcel: () => void;
}

export function ExportAndMethodologySection({
  analytics,
  datasetMeta,
  filters,
  onExportCsv,
  onExportPdf,
  onExportExcel,
}: ExportAndMethodologySectionProps) {
  const scopeText = formatActiveFiltersText(filters);
  const hasRecords = analytics.totalHeadcount > 0;

  return (
    <section id="exports" className="space-y-6 scroll-mt-24">
      <div className="bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 sm:p-8 shadow-[0_8px_24px_rgba(41,40,33,0.05)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#8C6D3B]">
              Decision Outputs &amp; Filtered Exports
            </p>
            <h2 className="font-display text-[21px] sm:text-[24px] font-bold text-[#292821]">
              Download Filtered Data &amp; Executive Story Brief
            </h2>
            <p className="text-[14px] text-[#6A6156] leading-relaxed">
              Every export reflects your active cohort (
              <span className="font-mono font-semibold text-[#292821] tabular-nums">
                {fmtNum(analytics.totalHeadcount)} records
              </span>{' '}
              from {datasetMeta.name}). Active filter scope:{' '}
              <span className="font-medium text-[#292821]">{scopeText}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExportCsv}
              disabled={!hasRecords}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-[13px] font-semibold text-[#292821] bg-[#FFFCF7] border border-[#E4D9C9] rounded-lg hover:bg-[#EFE7DA]/70 hover:border-[#B39460] disabled:opacity-45 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315C55]"
            >
              <Table className="w-4 h-4 text-[#B39460]" aria-hidden="true" />
              <span>Download Filtered CSV</span>
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              disabled={!hasRecords}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-[13px] font-semibold text-[#292821] bg-[#FFFCF7] border border-[#E4D9C9] rounded-lg hover:bg-[#E8F0EE]/80 hover:border-[#315C55]/60 disabled:opacity-45 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315C55]"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#315C55]" aria-hidden="true" />
              <span>Download Filtered Excel</span>
            </button>

            <button
              type="button"
              onClick={onExportPdf}
              disabled={!hasRecords}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-[13px] font-semibold text-[#FFFCF7] bg-[#0B182C] rounded-lg hover:bg-[#142947] active:translate-y-px disabled:opacity-45 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B39460]"
            >
              <FileText className="w-4 h-4 text-[#D7BE8E]" aria-hidden="true" />
              <span>Download Story PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Methodology & Ethical Guardrails */}
      <div className="bg-[#EFE7DA]/80 border border-[#E4D9C9] rounded-2xl p-6 sm:p-7">
        <div className="flex items-start gap-3.5">
          <ShieldCheck className="w-5 h-5 text-[#315C55] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-2.5 text-[13.5px] text-[#5C5449] leading-[1.68]">
            <h3 className="font-display text-[16px] font-semibold text-[#292821]">
              Analytical Methodology &amp; Ethical Data Standards
            </h3>
            <p>
              <span className="font-semibold text-[#292821]">Attrition Formula:</span> Overall and subgroup attrition rates are computed strictly as{' '}
              <span className="font-mono text-[#292821] text-[12.5px]">(Exits in subgroup ÷ Total employees in subgroup) × 100</span>. Voluntary and involuntary exit percentages represent their share of total exits, distinctly separated from voluntary attrition as a percentage of total headcount. Blank exit fields (<span className="font-mono text-[12.5px]">Exit_Date</span>, <span className="font-mono text-[12.5px]">Exit_Type</span>, <span className="font-mono text-[12.5px]">Exit_Reason</span>) for retained employees (<span className="font-mono text-[12.5px]">Attrition = No</span>) are handled as expected non-exit records.
            </p>
            <p>
              <span className="font-semibold text-[#292821]">Data Source &amp; Ethical Use:</span>{' '}
              {datasetMeta.isDefault ? (
                <>
                  The active built-in dataset contains <span className="font-mono text-[#292821]">{fmtNum(datasetMeta.recordCount)}</span> synthetic employee records designed for executive HR business storytelling.
                </>
              ) : (
                <>
                  Active analysis reflects your uploaded file <span className="font-semibold text-[#292821]">{datasetMeta.name}</span> (<span className="font-mono text-[#292821]">{fmtNum(datasetMeta.recordCount)}</span> validated records; no synthetic or replacement rows added).
                </>
              )}{' '}
              Observed relationships represent cohort associations—not proven causality. Gender, age, and individual performance ratings are never used to judge individuals, profile protected attributes, or recommend individual employment actions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
