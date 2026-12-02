import { ChartConfiguration } from 'chart.js';
import { useMemo } from 'react';
import { AnalyticsSummary } from '../types/hr';
import { fmtNum, fmtPct } from '../utils/analyticsEngine';
import { ChartCanvas } from './ChartCanvas';

interface HighPerformerSectionProps {
  analytics: AnalyticsSummary;
}

export function HighPerformerSection({ analytics }: HighPerformerSectionProps) {
  const hp = analytics.highPerformers;

  // CHART 5: High-Performer Exit Reasons Bar Chart (distinguishing exit counts from % share)
  const hpReasonsConfig: ChartConfiguration = useMemo(() => {
    const reasons = hp.exitReasons;
    return {
      type: 'bar',
      data: {
        labels: reasons.map((r) => r.reason),
        datasets: [
          {
            label: 'High-Performer Exits (Count)',
            data: reasons.map((r) => r.count),
            backgroundColor: reasons.map((_, idx) => (idx === 0 ? '#A94438' : '#315C55')),
            borderRadius: 5,
            barThickness: 22,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 6, right: 16, bottom: 2, left: 4 },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0B182C',
            titleColor: '#FFFCF7',
            bodyColor: '#EFE7DA',
            cornerRadius: 8,
            padding: 12,
            titleFont: { family: 'Manrope', size: 12, weight: 700 },
            bodyFont: { family: 'Inter', size: 12 },
            callbacks: {
              label: (ctx) => {
                const item = reasons[ctx.dataIndex];
                if (!item) return '';
                return [
                  `Exits: ${item.count} high performers`,
                  `Share of HP Exits: ${item.percentOfExits.toFixed(1)}%`,
                  `Voluntary: ${item.voluntaryCount} · Involuntary: ${item.involuntaryCount}`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { precision: 0, color: '#6A6156', font: { size: 11.5 }, padding: 6 },
            grid: { color: '#EDE4D6' },
            border: { display: false },
            title: {
              display: true,
              text: 'Number of High-Performer Exits (Count)',
              color: '#6A6156',
              font: { size: 11.5, weight: 600 },
              padding: { top: 6 },
            },
          },
          y: {
            grid: { display: false },
            border: { display: false },
            ticks: { color: '#292821', font: { size: 12, weight: 600 }, padding: 6 },
          },
        },
      },
    };
  }, [hp.exitReasons]);

  return (
    <section id="high-performers" className="space-y-7 scroll-mt-24">
      <div className="border-b border-[#E4D9C9] pb-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#8C6D3B]">
          High-Performer Retention Insights · Performance Rating 4 &amp; 5
        </p>
        <h2 className="font-display text-[22px] sm:text-[26px] leading-[1.22] tracking-[-0.015em] font-bold text-[#292821] mt-1.5">
          Are High-Performing Employees Leaving, and Why?
        </h2>
        <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#6A6156] mt-1.5 max-w-3xl">
          Dedicated talent-retention diagnostic for top-rated contributors (Performance Rating 4 or 5). Ratings are analysed at cohort level only and never used for individual employment actions.
        </p>
      </div>

      {/* High-Performer KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="relative overflow-hidden bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 shadow-[0_8px_24px_rgba(41,40,33,0.05)]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#0F233F]" aria-hidden="true" />
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156]">
            High-Performer Cohort
          </p>
          <p className="mt-2.5 font-display tabular-nums text-[34px] leading-[1.06] tracking-[-0.02em] font-bold text-[#292821]">
            {fmtNum(hp.headcount)}
          </p>
          <p className="mt-3 pt-3 border-t border-[#E4D9C9]/70 text-[13px] text-[#6A6156] tabular-nums">
            {fmtPct(hp.shareOfWorkforce)} of selected workforce
          </p>
        </div>

        <div className="relative overflow-hidden bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 shadow-[0_8px_24px_rgba(41,40,33,0.05)]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#A94438]" aria-hidden="true" />
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156]">
            High-Performer Exits
          </p>
          <p className="mt-2.5 font-display tabular-nums text-[34px] leading-[1.06] tracking-[-0.02em] font-bold text-[#A94438]">
            {fmtNum(hp.exits)}
          </p>
          <p className="mt-3 pt-3 border-t border-[#E4D9C9]/70 text-[13px] text-[#6A6156] tabular-nums">
            {fmtPct(hp.shareOfTotalExits)} of all exits · {hp.voluntaryExits} vol / {hp.involuntaryExits} invol
          </p>
        </div>

        <div className="relative overflow-hidden bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 shadow-[0_8px_24px_rgba(41,40,33,0.05)]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#315C55]" aria-hidden="true" />
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156]">
            HP Attrition Rate
          </p>
          <p className="mt-2.5 font-display tabular-nums text-[34px] leading-[1.06] tracking-[-0.02em] font-bold text-[#292821]">
            {fmtPct(hp.attritionRate)}
          </p>
          <p className="mt-3 pt-3 border-t border-[#E4D9C9]/70 text-[13px] text-[#6A6156] tabular-nums">
            Rating 1–3 cohort rate: <span className="font-semibold text-[#292821]">{fmtPct(hp.nonHpAttritionRate)}</span>
          </p>
        </div>

        <div className="relative overflow-hidden bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 shadow-[0_8px_24px_rgba(41,40,33,0.05)]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#B39460]" aria-hidden="true" />
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156]">
            Avg Tenure of HP Leavers
          </p>
          <p className="mt-2.5 font-display tabular-nums text-[34px] leading-[1.06] tracking-[-0.02em] font-bold text-[#292821]">
            {hp.avgTenureLeavers !== null ? `${hp.avgTenureLeavers.toFixed(2)} yrs` : '—'}
          </p>
          <p className="mt-3 pt-3 border-t border-[#E4D9C9]/70 text-[13px] text-[#6A6156] tabular-nums">
            Voluntary share of HP exits: <span className="font-semibold text-[#292821]">{fmtPct(hp.voluntaryShareOfHpExits)}</span>
          </p>
        </div>
      </div>

      {/* Chart 5 + Exit Reason Table + Department/Level Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.05)] flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[17px] sm:text-[18px] font-semibold text-[#292821]">
              High-Performer Exit Reasons (Count vs. Share)
            </h3>
            <p className="text-[13px] text-[#6A6156] mt-1">
              Recorded primary exit reasons among Rating 4–5 leavers ({fmtNum(hp.exits)} total exits).
            </p>
          </div>

          <div className="mt-5">
            {hp.exitReasons.length > 0 ? (
              <ChartCanvas
                config={hpReasonsConfig}
                heightClass="h-68"
                ariaLabel="Bar chart of exit reasons among high-performing leavers"
              />
            ) : (
              <p className="text-sm text-[#6A6156] py-10 text-center">
                Zero high-performer exits in the current filter selection.
              </p>
            )}
          </div>

          {hp.exitReasons.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#E4D9C9]/80 overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-[#6A6156] border-b border-[#E4D9C9]">
                    <th className="py-2 text-left font-semibold">Exit Reason</th>
                    <th className="py-2 text-right font-semibold">Exits (Count)</th>
                    <th className="py-2 text-right font-semibold">Share of HP Exits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE4D6]">
                  {hp.exitReasons.map((r) => (
                    <tr key={r.reason} className="hover:bg-[#F5EFE4]/70 transition-colors">
                      <td className="py-2.5 font-medium text-[#292821]">{r.reason}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{r.count}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-[#292821]">
                        {fmtPct(r.percentOfExits)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.05)] flex flex-col justify-between space-y-6">
          <div>
            <h3 className="font-display text-[17px] sm:text-[18px] font-semibold text-[#292821]">
              High-Performer Distribution by Department &amp; Job Level
            </h3>
            <p className="text-[13px] text-[#6A6156] mt-1">
              Where top-rated talent is concentrated and where exits are occurring.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-7">
              <div className="overflow-x-auto">
                <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156] mb-2.5">
                  By Department
                </h4>
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E4D9C9] text-[#6A6156]">
                      <th className="py-2 text-left font-medium">Dept</th>
                      <th className="py-2 text-right font-medium">HP Staff</th>
                      <th className="py-2 text-right font-medium">Exits</th>
                      <th className="py-2 text-right font-medium">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE4D6]">
                    {hp.byDepartment.map((d) => (
                      <tr key={d.label} className="hover:bg-[#F5EFE4]/70 transition-colors">
                        <td className="py-2.5 font-medium text-[#292821]">{d.label}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{d.headcount}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{d.exits}</td>
                        <td
                          className={`py-2.5 text-right font-mono tabular-nums font-semibold ${
                            d.attritionRate > hp.attritionRate ? 'text-[#A94438]' : 'text-[#292821]'
                          }`}
                        >
                          {fmtPct(d.attritionRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto">
                <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156] mb-2.5">
                  By Job Level
                </h4>
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E4D9C9] text-[#6A6156]">
                      <th className="py-2 text-left font-medium">Level</th>
                      <th className="py-2 text-right font-medium">HP Staff</th>
                      <th className="py-2 text-right font-medium">Exits</th>
                      <th className="py-2 text-right font-medium">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE4D6]">
                    {hp.byJobLevel.map((j) => (
                      <tr key={j.label} className="hover:bg-[#F5EFE4]/70 transition-colors">
                        <td className="py-2.5 font-medium text-[#292821]">{j.label}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{j.headcount}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{j.exits}</td>
                        <td
                          className={`py-2.5 text-right font-mono tabular-nums font-semibold ${
                            j.attritionRate > hp.attritionRate ? 'text-[#A94438]' : 'text-[#292821]'
                          }`}
                        >
                          {fmtPct(j.attritionRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4D9C9] bg-[#EFE7DA]/75 -mx-6 sm:-mx-7 -mb-6 sm:-mb-7 px-6 sm:px-7 py-5 rounded-b-2xl">
            <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#315C55] mb-1.5">
              Organisational Continuity Impact
            </h4>
            <p className="text-[13.5px] leading-relaxed text-[#292821]">{hp.continuityNarrative}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
