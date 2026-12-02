import { ChartConfiguration } from 'chart.js';
import { useMemo } from 'react';
import { AnalyticsSummary, DriverAnalysis } from '../types/hr';
import { fmtNum, fmtPct } from '../utils/analyticsEngine';
import { ChartCanvas } from './ChartCanvas';

interface AttritionDriversSectionProps {
  analytics: AnalyticsSummary;
}

function buildDriverChartConfig(
  driver: DriverAnalysis,
  overallRate: number,
  chartStyle: 'column' | 'line' | 'hbar'
): ChartConfiguration {
  const labels = driver.buckets.map((b) => b.label);
  const rates = driver.buckets.map((b) => b.attritionRate);
  const maxRate = Math.max(...rates, 10);

  if (chartStyle === 'line') {
    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Attrition Rate (%)',
            data: rates,
            borderColor: '#315C55',
            backgroundColor: 'rgba(49, 92, 85, 0.10)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.25,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: driver.buckets.map((b) =>
              b.label === driver.highlightLabel && b.attritionRate > overallRate ? '#A94438' : '#315C55'
            ),
            pointBorderColor: '#FFFCF7',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 10, right: 14, bottom: 2, left: 4 },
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
                const b = driver.buckets[ctx.dataIndex];
                if (!b) return '';
                return [
                  `Attrition Rate: ${b.attritionRate.toFixed(1)}%`,
                  `Exits: ${b.exits} of ${b.headcount} employees`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { color: '#292821', font: { size: 11.5, weight: 500 }, padding: 6 },
          },
          y: {
            beginAtZero: true,
            suggestedMax: Math.ceil(maxRate + 8),
            grid: { color: '#EDE4D6' },
            border: { display: false },
            ticks: {
              color: '#6A6156',
              font: { size: 11.5 },
              padding: 6,
              callback: (v) => `${v}%`,
            },
          },
        },
      },
    };
  }

  const isHorizontal = chartStyle === 'hbar';
  return {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Attrition Rate (%)',
          data: rates,
          backgroundColor: driver.buckets.map((b) => {
            if (b.label === driver.highlightLabel && b.attritionRate > overallRate) return '#A94438';
            if (b.attritionRate > overallRate) return '#B39460';
            return '#315C55';
          }),
          borderRadius: 5,
          maxBarThickness: isHorizontal ? 24 : 44,
        },
      ],
    },
    options: {
      indexAxis: isHorizontal ? 'y' : 'x',
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: { top: 8, right: 14, bottom: 2, left: 4 },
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
              const b = driver.buckets[ctx.dataIndex];
              if (!b) return '';
              return [
                `Attrition Rate: ${b.attritionRate.toFixed(1)}%`,
                `Headcount: ${b.headcount} · Exits: ${b.exits}`,
                `Voluntary exits: ${b.voluntaryExits}`,
              ];
            },
          },
        },
      },
      scales: isHorizontal
        ? {
            x: {
              beginAtZero: true,
              suggestedMax: Math.ceil(maxRate + 6),
              grid: { color: '#EDE4D6' },
              border: { display: false },
              ticks: {
                color: '#6A6156',
                font: { size: 11.5 },
                padding: 6,
                callback: (v) => `${v}%`,
              },
            },
            y: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: '#292821', font: { size: 11.5, weight: 600 }, padding: 6 },
            },
          }
        : {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: '#292821', font: { size: 11.5, weight: 500 }, padding: 6 },
            },
            y: {
              beginAtZero: true,
              suggestedMax: Math.ceil(maxRate + 6),
              grid: { color: '#EDE4D6' },
              border: { display: false },
              ticks: {
                color: '#6A6156',
                font: { size: 11.5 },
                padding: 6,
                callback: (v) => `${v}%`,
              },
            },
          },
    },
  };
}

interface DriverCardProps {
  indexLabel: string;
  driver: DriverAnalysis;
  overallRate: number;
  chartStyle: 'column' | 'line' | 'hbar';
}

function DriverCard({ indexLabel, driver, overallRate, chartStyle }: DriverCardProps) {
  const config = useMemo(
    () => buildDriverChartConfig(driver, overallRate, chartStyle),
    [driver, overallRate, chartStyle]
  );

  return (
    <article className="bg-[#FFFCF7] border border-[#E4D9C9] rounded-2xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(41,40,33,0.05)] hover:border-[#D4C3AA] transition-colors duration-150 flex flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="pb-4 border-b border-[#E4D9C9]/70">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase text-[#B39460]">
              Factor {indexLabel}
            </span>
            <span className="text-[12px] font-mono tabular-nums font-semibold text-[#8C6D3B]">
              Peak: {driver.highlightLabel}
            </span>
          </div>
          <h3 className="font-display text-[17.5px] sm:text-[18.5px] font-bold tracking-[-0.01em] text-[#292821]">
            {driver.title}
          </h3>
          <p className="text-[13.5px] text-[#6A6156] leading-relaxed mt-1">{driver.subtitle}</p>
        </div>

        <div className="pt-1">
          <ChartCanvas
            config={config}
            heightClass="h-60 sm:h-64"
            ariaLabel={`Chart showing attrition rate across ${driver.title}`}
          />
        </div>

        {/* Underlying counts, exits, and rates table */}
        <div className="overflow-x-auto border-t border-[#E4D9C9]/80 pt-4">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[#6A6156] border-b border-[#E4D9C9]">
                <th className="py-2 text-left font-semibold">Group</th>
                <th className="py-2 text-right font-semibold">Headcount</th>
                <th className="py-2 text-right font-semibold">Exits</th>
                <th className="py-2 text-right font-semibold">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE4D6]">
              {driver.buckets.map((b) => (
                <tr key={b.label} className="hover:bg-[#F5EFE4]/70 transition-colors">
                  <td className="py-2.5 font-medium text-[#292821]">{b.label}</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">
                    {fmtNum(b.headcount)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-[#6A6156]">
                    {fmtNum(b.exits)}
                  </td>
                  <td
                    className={`py-2.5 text-right font-mono tabular-nums font-semibold ${
                      b.headcount > 0 && b.attritionRate > overallRate ? 'text-[#A94438]' : 'text-[#292821]'
                    }`}
                  >
                    {b.headcount > 0 ? fmtPct(b.attritionRate) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="px-4 py-3.5 rounded-xl bg-[#F7F1E7] border border-[#E4D9C9]/80">
        <p className="text-[13.5px] leading-relaxed text-[#4E493F]">{driver.narrative}</p>
      </div>
    </article>
  );
}

export function AttritionDriversSection({ analytics }: AttritionDriversSectionProps) {
  const { drivers, attritionRate } = analytics;

  return (
    <section id="drivers" className="space-y-7 scroll-mt-24">
      <div className="border-b border-[#D8CBB8] pb-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.10em] text-[#8C6D3B]">
          Insight · Six Associated Factors
        </p>
        <h2 className="font-display text-[22px] sm:text-[26px] leading-[1.22] tracking-[-0.015em] font-bold text-[#292821] mt-1.5">
          What Factors Are Associated With Employee Attrition?
        </h2>
        <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#5C5449] mt-1.5 max-w-3xl">
          Every driver displays underlying subgroup headcount, exits, and attrition rate (%). Patterns reflect observed associations in the selected cohort rather than proven causation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 xl:gap-7 items-stretch">
        <DriverCard indexLabel="01" driver={drivers.overtime} overallRate={attritionRate} chartStyle="column" />
        <DriverCard indexLabel="02" driver={drivers.jobSatisfaction} overallRate={attritionRate} chartStyle="line" />
        <DriverCard indexLabel="03" driver={drivers.managerRating} overallRate={attritionRate} chartStyle="column" />
        <DriverCard indexLabel="04" driver={drivers.compensation} overallRate={attritionRate} chartStyle="hbar" />
        <DriverCard indexLabel="05" driver={drivers.tenure} overallRate={attritionRate} chartStyle="column" />
        <DriverCard indexLabel="06" driver={drivers.promotionGap} overallRate={attritionRate} chartStyle="line" />
      </div>
    </section>
  );
}
