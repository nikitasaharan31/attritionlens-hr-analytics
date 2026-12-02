import { ChartConfiguration } from 'chart.js';
import { useMemo, useState } from 'react';
import { AnalyticsSummary } from '../types/hr';
import { fmtNum, fmtPct } from '../utils/analyticsEngine';
import { ChartCanvas } from './ChartCanvas';

interface WhoIsLeavingSectionProps {
  analytics: AnalyticsSummary;
}

const LOCATION_COLORS = ['#0F233F', '#315C55', '#B39460', '#5E7C76', '#C8B088', '#82796D'];
const REASON_PALETTE = ['#0F233F', '#315C55', '#A94438', '#B39460', '#5A7670', '#82796D', '#C9B18A'];

export function WhoIsLeavingSection({ analytics }: WhoIsLeavingSectionProps) {
  const [matrixView, setMatrixView] = useState<'grouped' | 'heatmap'>('grouped');

  // CHART 1: Department-wise Horizontal Bar Chart
  const deptChartConfig: ChartConfiguration = useMemo(() => {
    const labels = analytics.byDepartment.map((d) => d.label);
    const rates = analytics.byDepartment.map((d) => d.attritionRate);
    const maxRate = Math.max(...rates, 0);

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: rates,
            backgroundColor: analytics.byDepartment.map((d, idx) => {
              if (idx === 0 && d.attritionRate > 0 && d.attritionRate === maxRate) return '#A94438';
              if (d.attritionRate > analytics.attritionRate) return '#B39460';
              return '#315C55';
            }),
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
                const dept = analytics.byDepartment[ctx.dataIndex];
                if (!dept) return '';
                return [
                  `Attrition Rate: ${dept.attritionRate.toFixed(1)}%`,
                  `Exits: ${dept.exits} of ${dept.headcount} employees`,
                  `Voluntary: ${dept.voluntaryExits} · Involuntary: ${dept.involuntaryExits}`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            beginAtZero: true,
            suggestedMax: Math.max(30, Math.ceil(maxRate + 5)),
            grid: { color: '#EDE4D6' },
            border: { display: false },
            title: {
              display: true,
              text: 'Attrition Rate (%)',
              color: '#6A6156',
              font: { size: 11.5, weight: 600 },
              padding: { top: 6 },
            },
            ticks: {
              font: { size: 11.5 },
              color: '#6A6156',
              callback: (v) => `${v}%`,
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
  }, [analytics.byDepartment, analytics.attritionRate]);

  // CHART 2: Exit Reasons Donut Chart
  const exitReasonsConfig: ChartConfiguration = useMemo(() => {
    const reasons = analytics.exitReasons;
    return {
      type: 'doughnut',
      data: {
        labels: reasons.map((r) => r.reason),
        datasets: [
          {
            data: reasons.map((r) => r.count),
            backgroundColor: reasons.map((_, idx) => REASON_PALETTE[idx % REASON_PALETTE.length]),
            borderColor: '#FFFCF7',
            borderWidth: 2.5,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        layout: {
          padding: { top: 6, right: 8, bottom: 4, left: 8 },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              pointStyle: 'rectRounded',
              padding: 14,
              color: '#292821',
              font: { size: 11.5, weight: 500 },
            },
          },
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
                return `${item.reason}: ${item.count} exits (${item.percentOfExits.toFixed(1)}%)`;
              },
            },
          },
        },
      },
    };
  }, [analytics.exitReasons]);

  // CHART 4: Job Level x Location Grouped Bar Chart
  const levelLocationChartConfig: ChartConfiguration = useMemo(() => {
    const { jobLevels, locations, cells } = analytics.jobLevelLocationMatrix;
    return {
      type: 'bar',
      data: {
        labels: jobLevels,
        datasets: locations.map((loc, locIdx) => ({
          label: loc,
          data: jobLevels.map((jl) => {
            const cell = cells.find((c) => c.jobLevel === jl && c.location === loc);
            return cell ? cell.attritionRate : 0;
          }),
          backgroundColor: LOCATION_COLORS[locIdx % LOCATION_COLORS.length],
          borderRadius: 4,
          maxBarThickness: 28,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 6, right: 12, bottom: 2, left: 4 },
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              pointStyle: 'rectRounded',
              padding: 14,
              color: '#292821',
              font: { size: 12, weight: 500 },
            },
          },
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
                const jl = jobLevels[ctx.dataIndex];
                const loc = ctx.dataset.label || '';
                const cell = cells.find((c) => c.jobLevel === jl && c.location === loc);
                if (!cell) return '';
                return `${loc}: ${cell.attritionRate.toFixed(1)}% (${cell.exits}/${cell.headcount})`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            title: {
              display: true,
              text: 'Job Level',
              color: '#6A6156',
              font: { size: 11.5, weight: 600 },
              padding: { top: 6 },
            },
            ticks: { color: '#292821', font: { size: 12, weight: 600 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: '#EDE4D6' },
            border: { display: false },
            title: {
              display: true,
              text: 'Attrition Rate (%)',
              color: '#6A6156',
              font: { size: 11.5, weight: 600 },
              padding: { bottom: 6 },
            },
            ticks: {
              font: { size: 11.5 },
              color: '#6A6156',
              callback: (v) => `${v}%`,
            },
          },
        },
      },
    };
  }, [analytics.jobLevelLocationMatrix]);

  const getHeatCellClass = (rate: number, headcount: number) => {
    if (headcount === 0) return 'bg-[#F5EFE4] text-[#6A6156]';
    if (rate >= 25) return 'bg-[#F9ECE9] border border-[#E6C5BE] text-[#7D2B22] font-semibold';
    if (rate >= 18) return 'bg-[#F6EFE1] border border-[#E0CFAF] text-[#6E5429] font-semibold';
    if (rate >= 12) return 'bg-[#EFE7DA] border border-[#DFD2BE] text-[#292821]';
    return 'bg-[#E8F0EE] border border-[#C6DBD6] text-[#22443F]';
  };

  return (
    <section id="workforce-mix" className="space-y-6 scroll-mt-24">
      <div className="border-b border-[#E4D9C9] pb-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#8C6D3B]">
          Context · Population Breakdown
        </p>
        <h2 className="font-display text-[22px] sm:text-[26px] leading-[1.22] tracking-[-0.015em] font-bold text-[#292821] mt-1.5">
          Who Is Leaving and From Where?
        </h2>
        <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#6A6156] mt-1.5 max-w-3xl">
          Subgroup comparisons ranked by calculated attrition rate (Exits ÷ Subgroup Headcount × 100), not raw exit volume alone.
        </p>
      </div>

      {/* Row 1: Chart 1 (Department Horizontal Bar) & Chart 2 (Exit Reasons Donut) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.05)] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-[17px] sm:text-[18px] font-semibold text-[#292821]">
                Department-Wise Attrition Rate (%)
              </h3>
              <span className="text-[12.5px] text-[#6A6156] font-mono tabular-nums font-medium">
                Baseline: {fmtPct(analytics.attritionRate)}
              </span>
            </div>
            <p className="text-[13px] text-[#6A6156] mt-1">
              Terracotta highlights the highest-rate department; antique gold marks units above the {fmtPct(analytics.attritionRate)} selection average.
            </p>
          </div>

          <div className="mt-5">
            {analytics.byDepartment.length > 0 ? (
              <ChartCanvas
                config={deptChartConfig}
                heightClass="h-72"
                ariaLabel="Horizontal bar chart of attrition rate by department"
              />
            ) : (
              <p className="text-sm text-[#6A6156] py-12 text-center">No department records match the current filter.</p>
            )}
          </div>

          {analytics.highestDept && analytics.lowestDept && (
            <div className="mt-5 pt-4 border-t border-[#E4D9C9]/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div>
                <span className="text-[#6A6156]">Highest Attrition Unit: </span>
                <span className="font-semibold text-[#A94438]">
                  {analytics.highestDept.label} ({fmtPct(analytics.highestDept.attritionRate)} · {analytics.highestDept.exits}/{fmtNum(analytics.highestDept.headcount)})
                </span>
              </div>
              <div>
                <span className="text-[#6A6156]">Lowest Attrition Unit: </span>
                <span className="font-semibold text-[#315C55]">
                  {analytics.lowestDept.label} ({fmtPct(analytics.lowestDept.attritionRate)} · {analytics.lowestDept.exits}/{fmtNum(analytics.lowestDept.headcount)})
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.05)] flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[17px] sm:text-[18px] font-semibold text-[#292821]">
              Recorded Exit Reasons Distribution
            </h3>
            <p className="text-[13px] text-[#6A6156] mt-1">
              Share of {fmtNum(analytics.totalExits)} recorded separations by primary exit reason.
            </p>
          </div>

          <div className="mt-5">
            {analytics.exitReasons.length > 0 ? (
              <ChartCanvas
                config={exitReasonsConfig}
                heightClass="h-72"
                ariaLabel="Donut chart of recorded exit reasons"
              />
            ) : (
              <p className="text-sm text-[#6A6156] py-12 text-center">
                No exits recorded in the selected population.
              </p>
            )}
          </div>

          {analytics.exitReasons.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#E4D9C9]/80 text-[13px] text-[#6A6156]">
              Top reason:{' '}
              <span className="font-semibold text-[#292821]">{analytics.exitReasons[0].reason}</span> (
              <span className="font-mono tabular-nums font-medium text-[#292821]">
                {analytics.exitReasons[0].count} exits · {fmtPct(analytics.exitReasons[0].percentOfExits)}
              </span>
              )
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Chart 4 (Job Level & Location Grouped Bar / Heatmap Matrix) */}
      <div className="bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E4D9C9]/80">
          <div>
            <h3 className="font-display text-[17px] sm:text-[18px] font-semibold text-[#292821]">
              Attrition Rate Across Job Levels &amp; Office Locations
            </h3>
            <p className="text-[13px] text-[#6A6156] mt-1">
              Compare how seniority tiers and regional hubs contribute to overall attrition rates.
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-[#EFE7DA] border border-[#E4D9C9] rounded-lg self-start shrink-0">
            <button
              type="button"
              onClick={() => setMatrixView('grouped')}
              className={`px-3.5 py-1.5 text-[12.5px] font-semibold rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer ${
                matrixView === 'grouped'
                  ? 'bg-[#FFFCF7] text-[#292821] shadow-xs'
                  : 'text-[#6A6156] hover:text-[#292821]'
              }`}
            >
              Grouped Bar Chart
            </button>
            <button
              type="button"
              onClick={() => setMatrixView('heatmap')}
              className={`px-3.5 py-1.5 text-[12.5px] font-semibold rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer ${
                matrixView === 'heatmap'
                  ? 'bg-[#FFFCF7] text-[#292821] shadow-xs'
                  : 'text-[#6A6156] hover:text-[#292821]'
              }`}
            >
              Heatmap Matrix
            </button>
          </div>
        </div>

        <div className="mt-5">
          {analytics.totalHeadcount === 0 ? (
            <p className="text-sm text-[#6A6156] py-10 text-center">No records available.</p>
          ) : matrixView === 'grouped' ? (
            <ChartCanvas
              config={levelLocationChartConfig}
              heightClass="h-80"
              ariaLabel="Grouped bar chart comparing attrition rates by job level and location"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-[#E4D9C9] text-[#6A6156]">
                    <th className="py-2.5 px-3 text-left font-semibold">Job Level</th>
                    {analytics.jobLevelLocationMatrix.locations.map((loc) => (
                      <th key={loc} className="py-2.5 px-3 text-right font-semibold">
                        {loc}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE4D6]">
                  {analytics.jobLevelLocationMatrix.jobLevels.map((jl) => (
                    <tr key={jl}>
                      <td className="py-2.5 px-3 font-semibold text-[#292821] whitespace-nowrap">{jl}</td>
                      {analytics.jobLevelLocationMatrix.locations.map((loc) => {
                        const cell = analytics.jobLevelLocationMatrix.cells.find(
                          (c) => c.jobLevel === jl && c.location === loc
                        );
                        if (!cell) return <td key={loc} className="py-2.5 px-3 text-right">—</td>;
                        return (
                          <td key={loc} className="py-1.5 px-1.5 text-right">
                            <div
                              className={`rounded-lg px-2.5 py-2 font-mono tabular-nums ${getHeatCellClass(
                                cell.attritionRate,
                                cell.headcount
                              )}`}
                            >
                              <div className="text-[13px]">
                                {cell.headcount > 0 ? fmtPct(cell.attritionRate) : '—'}
                              </div>
                              <div className="text-[11px] opacity-80 mt-0.5">
                                {cell.headcount > 0 ? `${cell.exits}/${cell.headcount}` : '0 staff'}
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Clean 3-column summary tables: Department, Job Level, Location */}
        <div className="mt-7 pt-6 border-t border-[#E4D9C9] grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div>
            <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156] mb-3">
              Department Summary
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4D9C9] text-[#6A6156]">
                    <th className="py-2 text-left font-medium">Department</th>
                    <th className="py-2 text-right font-medium">Staff</th>
                    <th className="py-2 text-right font-medium">Exits</th>
                    <th className="py-2 text-right font-medium">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE4D6]">
                  {analytics.byDepartment.map((d) => (
                    <tr key={d.label} className="hover:bg-[#F5EFE4]/70 transition-colors">
                      <td className="py-2.5 font-medium text-[#292821]">{d.label}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{fmtNum(d.headcount)}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{d.exits}</td>
                      <td
                        className={`py-2.5 text-right font-mono tabular-nums font-semibold ${
                          d.attritionRate > analytics.attritionRate ? 'text-[#A94438]' : 'text-[#292821]'
                        }`}
                      >
                        {fmtPct(d.attritionRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156] mb-3">
              Job Level Summary
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4D9C9] text-[#6A6156]">
                    <th className="py-2 text-left font-medium">Job Level</th>
                    <th className="py-2 text-right font-medium">Staff</th>
                    <th className="py-2 text-right font-medium">Exits</th>
                    <th className="py-2 text-right font-medium">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE4D6]">
                  {analytics.byJobLevel.map((j) => (
                    <tr key={j.label} className="hover:bg-[#F5EFE4]/70 transition-colors">
                      <td className="py-2.5 font-medium text-[#292821]">{j.label}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{fmtNum(j.headcount)}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{j.exits}</td>
                      <td
                        className={`py-2.5 text-right font-mono tabular-nums font-semibold ${
                          j.attritionRate > analytics.attritionRate ? 'text-[#A94438]' : 'text-[#292821]'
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

          <div>
            <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#6A6156] mb-3">
              Location Summary
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4D9C9] text-[#6A6156]">
                    <th className="py-2 text-left font-medium">Location</th>
                    <th className="py-2 text-right font-medium">Staff</th>
                    <th className="py-2 text-right font-medium">Exits</th>
                    <th className="py-2 text-right font-medium">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE4D6]">
                  {analytics.byLocation.map((l) => (
                    <tr key={l.label} className="hover:bg-[#F5EFE4]/70 transition-colors">
                      <td className="py-2.5 font-medium text-[#292821]">{l.label}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{fmtNum(l.headcount)}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">{l.exits}</td>
                      <td
                        className={`py-2.5 text-right font-mono tabular-nums font-semibold ${
                          l.attritionRate > analytics.attritionRate ? 'text-[#A94438]' : 'text-[#292821]'
                        }`}
                      >
                        {fmtPct(l.attritionRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
