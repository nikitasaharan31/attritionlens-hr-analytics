import { AnalyticsSummary } from '../types/hr';
import { fmtNum, fmtPct } from '../utils/analyticsEngine';

interface KpiStripProps {
  analytics: AnalyticsSummary;
}

export function KpiStrip({ analytics }: KpiStripProps) {
  const rateSeverityColor =
    analytics.totalExits === 0
      ? 'text-[#315C55]'
      : analytics.attritionRate >= 20
        ? 'text-[#A94438]'
        : analytics.attritionRate >= 15
          ? 'text-[#8C6D3B]'
          : 'text-[#315C55]';

  const rateCardBg =
    analytics.totalExits === 0
      ? 'bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-[#EEF4F2]'
      : analytics.attritionRate >= 20
        ? 'bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-[#F9ECEA]'
        : analytics.attritionRate >= 15
          ? 'bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-[#F6EFE2]'
          : 'bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-[#EEF4F2]';

  const rateTopAccent =
    analytics.totalExits === 0
      ? 'bg-[#315C55]'
      : analytics.attritionRate >= 20
        ? 'bg-[#A94438]'
        : analytics.attritionRate >= 15
          ? 'bg-[#B39460]'
          : 'bg-[#315C55]';

  const rateStatusText =
    analytics.totalExits === 0
      ? 'Zero exits in selection'
      : analytics.attritionRate >= 20
        ? 'Elevated turnover alert'
        : analytics.attritionRate >= 15
          ? 'Watchlist level'
          : 'Within moderate band';

  return (
    <section aria-label="Executive key performance indicators" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <article className="relative overflow-hidden bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-[#F6EFE4] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.06)] hover:shadow-[0_12px_30px_rgba(41,40,33,0.09)] hover:border-[#D4C3AA] transition-all duration-150 flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0F233F] to-[#B39460]" aria-hidden="true" />
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11.5px] font-semibold tracking-[0.09em] uppercase text-[#6A6156]">
                Total Headcount
              </p>
              <span className="font-mono text-[11px] font-semibold text-[#B39460]">01</span>
            </div>
            <p className="mt-3 font-display tabular-nums text-[38px] sm:text-[42px] leading-[1.02] tracking-[-0.03em] font-bold text-[#292821]">
              {fmtNum(analytics.totalHeadcount)}
            </p>
          </div>
          <p className="mt-5 pt-3.5 border-t border-[#E4D9C9]/80 text-[13px] text-[#6A6156] tabular-nums">
            <span className="font-semibold text-[#292821]">{fmtNum(analytics.retainedCount)}</span> retained ·{' '}
            <span className="font-semibold text-[#292821]">{fmtNum(analytics.totalExits)}</span> exited
          </p>
        </article>

        <article className="relative overflow-hidden bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-[#F4ECE0] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.06)] hover:shadow-[0_12px_30px_rgba(41,40,33,0.09)] hover:border-[#D4C3AA] transition-all duration-150 flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#B39460] to-[#C9AD7D]" aria-hidden="true" />
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11.5px] font-semibold tracking-[0.09em] uppercase text-[#6A6156]">
                Total Exits
              </p>
              <span className="font-mono text-[11px] font-semibold text-[#B39460]">02</span>
            </div>
            <p className="mt-3 font-display tabular-nums text-[38px] sm:text-[42px] leading-[1.02] tracking-[-0.03em] font-bold text-[#292821]">
              {fmtNum(analytics.totalExits)}
            </p>
          </div>
          <p className="mt-5 pt-3.5 border-t border-[#E4D9C9]/80 text-[13px] text-[#6A6156] tabular-nums">
            <span className="font-semibold text-[#292821]">{fmtNum(analytics.voluntaryExits)}</span> voluntary ·{' '}
            <span className="font-semibold text-[#292821]">{fmtNum(analytics.involuntaryExits)}</span> involuntary
          </p>
        </article>

        <article
          className={`relative overflow-hidden ${rateCardBg} border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.06)] hover:shadow-[0_12px_30px_rgba(41,40,33,0.09)] hover:border-[#D4C3AA] transition-all duration-150 flex flex-col justify-between`}
        >
          <div className={`absolute inset-x-0 top-0 h-[3px] ${rateTopAccent}`} aria-hidden="true" />
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11.5px] font-semibold tracking-[0.09em] uppercase text-[#6A6156]">
                Overall Attrition Rate
              </p>
              <span className="font-mono text-[11px] font-semibold text-[#B39460]">03</span>
            </div>
            <p className={`mt-3 font-display tabular-nums text-[38px] sm:text-[42px] leading-[1.02] tracking-[-0.03em] font-bold ${rateSeverityColor}`}>
              {fmtPct(analytics.attritionRate)}
            </p>
          </div>
          <p className="mt-5 pt-3.5 border-t border-[#E4D9C9]/80 text-[13px] text-[#6A6156]">
            Exits ÷ Headcount · <span className={`font-semibold ${rateSeverityColor}`}>{rateStatusText}</span>
          </p>
        </article>

        <article className="relative overflow-hidden bg-gradient-to-br from-[#FFFCF7] via-[#FFFCF7] to-[#EFF5F3] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.06)] hover:shadow-[0_12px_30px_rgba(41,40,33,0.09)] hover:border-[#D4C3AA] transition-all duration-150 flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#315C55] to-[#467A71]" aria-hidden="true" />
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11.5px] font-semibold tracking-[0.09em] uppercase text-[#6A6156]">
                Avg Tenure of Leavers
              </p>
              <span className="font-mono text-[11px] font-semibold text-[#B39460]">04</span>
            </div>
            <p className="mt-3 font-display tabular-nums text-[38px] sm:text-[42px] leading-[1.02] tracking-[-0.03em] font-bold text-[#292821]">
              {analytics.avgTenureLeavers !== null ? `${analytics.avgTenureLeavers.toFixed(2)} yrs` : '—'}
            </p>
          </div>
          <p className="mt-5 pt-3.5 border-t border-[#E4D9C9]/80 text-[13px] text-[#6A6156] tabular-nums">
            Retained average:{' '}
            <span className="font-semibold text-[#292821]">
              {analytics.avgTenureRetained !== null ? `${analytics.avgTenureRetained.toFixed(2)} yrs` : '—'}
            </span>
          </p>
        </article>
      </div>

      {/* Secondary Executive Split Row: Voluntary vs Involuntary & High-Performer Exposure */}
      <div className="bg-gradient-to-r from-[#FFFCF7] via-[#FAF6EE] to-[#F3ECE0] border border-[#E4D9C9] rounded-2xl px-6 py-5 shadow-[0_4px_14px_rgba(41,40,33,0.04)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 divide-y sm:divide-y-0 sm:divide-x divide-[#DFD3C1]">
        <div className="pt-2 sm:pt-0 sm:pr-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6A6156]">
            Voluntary Exits (% of All Exits)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display tabular-nums text-[22px] font-bold text-[#292821]">
              {fmtNum(analytics.voluntaryExits)}
            </span>
            <span className="font-mono tabular-nums text-[12.5px] font-semibold text-[#315C55]">
              ({fmtPct(analytics.voluntaryShareOfExits)} of exits)
            </span>
          </div>
          <p className="text-[12.5px] text-[#6A6156] mt-1 tabular-nums">
            {fmtPct(analytics.voluntaryAttritionRateOfHeadcount)} of total headcount
          </p>
        </div>

        <div className="pt-4 sm:pt-0 sm:px-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6A6156]">
            Involuntary Exits (% of All Exits)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display tabular-nums text-[22px] font-bold text-[#292821]">
              {fmtNum(analytics.involuntaryExits)}
            </span>
            <span className="font-mono tabular-nums text-[12.5px] font-semibold text-[#6A6156]">
              ({fmtPct(analytics.involuntaryShareOfExits)} of exits)
            </span>
          </div>
          <p className="text-[12.5px] text-[#6A6156] mt-1 tabular-nums">
            {fmtPct(analytics.involuntaryAttritionRateOfHeadcount)} of total headcount
          </p>
        </div>

        <div className="pt-4 sm:pt-0 sm:px-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6A6156]">
            High-Performer Exits (Rating 4–5)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display tabular-nums text-[22px] font-bold text-[#A94438]">
              {fmtNum(analytics.highPerformers.exits)}
            </span>
            <span className="font-mono tabular-nums text-[12.5px] font-medium text-[#292821]">
              ({fmtPct(analytics.highPerformers.attritionRate)} HP rate)
            </span>
          </div>
          <p className="text-[12.5px] text-[#6A6156] mt-1 tabular-nums">
            {fmtPct(analytics.highPerformers.shareOfTotalExits)} of all organisational exits
          </p>
        </div>

        <div className="pt-4 sm:pt-0 sm:pl-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6A6156]">
            Highest-Rate Department
          </p>
          <div className="mt-2 flex items-baseline gap-2 min-w-0">
            <span className="font-display text-[18px] font-bold text-[#292821] truncate">
              {analytics.highestDept ? analytics.highestDept.label : '—'}
            </span>
            {analytics.highestDept && (
              <span className="font-mono tabular-nums text-[13px] font-semibold text-[#A94438] shrink-0">
                {fmtPct(analytics.highestDept.attritionRate)}
              </span>
            )}
          </div>
          <p className="text-[12.5px] text-[#6A6156] mt-1 tabular-nums">
            {analytics.highestDept
              ? `${analytics.highestDept.exits} exits across ${fmtNum(analytics.highestDept.headcount)} staff`
              : 'No department data'}
          </p>
        </div>
      </div>
    </section>
  );
}
