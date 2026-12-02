import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { AnalyticsSummary, DatasetMeta, EmployeeRecord, FilterState } from '../types/hr';
import { fmtNum, fmtPct } from './analyticsEngine';

export function formatActiveFiltersText(filters: FilterState): string {
  const parts: string[] = [];
  if (filters.departments.length > 0) parts.push(`Departments: ${filters.departments.join(', ')}`);
  if (filters.jobLevels.length > 0) parts.push(`Job Levels: ${filters.jobLevels.join(', ')}`);
  if (filters.locations.length > 0) parts.push(`Locations: ${filters.locations.join(', ')}`);
  if (filters.attritionStatus !== 'All') parts.push(`Attrition: ${filters.attritionStatus}`);
  if (filters.exitType !== 'All') parts.push(`Exit Type: ${filters.exitType}`);
  if (filters.performanceRatings.length > 0) {
    parts.push(`Performance Rating: ${[...filters.performanceRatings].sort((a, b) => a - b).join(', ')}`);
  }
  if (filters.overtime !== 'All') parts.push(`Overtime: ${filters.overtime}`);
  return parts.length > 0 ? parts.join(' | ') : 'All Employees (No Active Filters)';
}

function makeFileStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportFilteredCsv(
  filteredRecords: EmployeeRecord[],
  datasetMeta: DatasetMeta,
  filters: FilterState
): void {
  const ws = XLSX.utils.json_to_sheet(filteredRecords);
  const csvContent = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const isFiltered =
    filters.departments.length > 0 ||
    filters.jobLevels.length > 0 ||
    filters.locations.length > 0 ||
    filters.attritionStatus !== 'All' ||
    filters.exitType !== 'All' ||
    filters.performanceRatings.length > 0 ||
    filters.overtime !== 'All';

  link.href = url;
  link.download = `AttritionLens_${isFiltered ? 'Filtered' : 'Full'}_${datasetMeta.name.replace(/\.[^.]+$/, '')}_${makeFileStamp()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportFilteredExcel(
  filteredRecords: EmployeeRecord[],
  analytics: AnalyticsSummary,
  datasetMeta: DatasetMeta,
  filters: FilterState
): void {
  const wb = XLSX.utils.book_new();

  const kpiRows = [
    { Metric: 'Active Dataset', Value: `${datasetMeta.name} (${datasetMeta.sheetName})` },
    { Metric: 'Data Source', Value: datasetMeta.sourceType },
    { Metric: 'Filter Scope', Value: formatActiveFiltersText(filters) },
    { Metric: 'Total Headcount (Filtered)', Value: analytics.totalHeadcount },
    { Metric: 'Total Exits', Value: analytics.totalExits },
    { Metric: 'Overall Attrition Rate (%)', Value: analytics.attritionRate },
    { Metric: 'Voluntary Exits', Value: analytics.voluntaryExits },
    { Metric: 'Voluntary Share of All Exits (%)', Value: analytics.voluntaryShareOfExits },
    { Metric: 'Voluntary Attrition Rate of Headcount (%)', Value: analytics.voluntaryAttritionRateOfHeadcount },
    { Metric: 'Involuntary Exits', Value: analytics.involuntaryExits },
    { Metric: 'Involuntary Share of All Exits (%)', Value: analytics.involuntaryShareOfExits },
    {
      Metric: 'Average Tenure of Leavers (Years)',
      Value: analytics.avgTenureLeavers !== null ? analytics.avgTenureLeavers : 'N/A',
    },
    { Metric: 'High-Performer Headcount (Rating 4-5)', Value: analytics.highPerformers.headcount },
    { Metric: 'High-Performer Exits', Value: analytics.highPerformers.exits },
    { Metric: 'High-Performer Attrition Rate (%)', Value: analytics.highPerformers.attritionRate },
  ];

  const kpiSheet = XLSX.utils.json_to_sheet(kpiRows);
  const deptSheet = XLSX.utils.json_to_sheet(
    analytics.byDepartment.map((d) => ({
      Department: d.label,
      Headcount: d.headcount,
      Exits: d.exits,
      Attrition_Rate_Pct: d.attritionRate,
      Voluntary_Exits: d.voluntaryExits,
      Involuntary_Exits: d.involuntaryExits,
    }))
  );

  const driverRows = [
    analytics.drivers.overtime,
    analytics.drivers.jobSatisfaction,
    analytics.drivers.managerRating,
    analytics.drivers.compensation,
    analytics.drivers.tenure,
    analytics.drivers.promotionGap,
  ].flatMap((drv) =>
    drv.buckets.map((b) => ({
      Driver: drv.title,
      Cohort: b.label,
      Headcount: b.headcount,
      Exits: b.exits,
      Attrition_Rate_Pct: b.attritionRate,
    }))
  );
  const driverSheet = XLSX.utils.json_to_sheet(driverRows);
  const dataSheet = XLSX.utils.json_to_sheet(filteredRecords);

  XLSX.utils.book_append_sheet(wb, kpiSheet, 'Summary_KPIs');
  XLSX.utils.book_append_sheet(wb, deptSheet, 'Department_Rates');
  XLSX.utils.book_append_sheet(wb, driverSheet, 'Attrition_Drivers');
  XLSX.utils.book_append_sheet(wb, dataSheet, 'Filtered_Employee_Data');

  XLSX.writeFile(wb, `AttritionLens_Export_${makeFileStamp()}.xlsx`);
}

let cachedFonts: { regular: string; bold: string } | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function loadUnicodeFonts(): Promise<{ regular: string; bold: string } | null> {
  if (cachedFonts) return cachedFonts;
  try {
    const [regRes, boldRes] = await Promise.all([
      fetch('/fonts/NotoSans-Regular.ttf'),
      fetch('/fonts/NotoSans-Bold.ttf'),
    ]);
    if (!regRes.ok || !boldRes.ok) return null;
    const [regBuf, boldBuf] = await Promise.all([regRes.arrayBuffer(), boldRes.arrayBuffer()]);
    cachedFonts = {
      regular: arrayBufferToBase64(regBuf),
      bold: arrayBufferToBase64(boldBuf),
    };
    return cachedFonts;
  } catch {
    return null;
  }
}

function sanitizeAsciiFallback(text: string): string {
  return text
    .replace(/₹/g, 'INR ')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/→/g, '->')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/—/g, '--')
    .replace(/–/g, '-')
    .replace(/·/g, '|')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"');
}

export async function exportStoryPdf(
  analytics: AnalyticsSummary,
  datasetMeta: DatasetMeta,
  filters: FilterState
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fonts = await loadUnicodeFonts();
  const useUnicode = Boolean(fonts);

  if (fonts) {
    doc.addFileToVFS('NotoSans-Regular.ttf', fonts.regular);
    doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal');
    doc.addFileToVFS('NotoSans-Bold.ttf', fonts.bold);
    doc.addFont('NotoSans-Bold.ttf', 'NotoSans', 'bold');
  }

  const fontFamily = useUnicode ? 'NotoSans' : 'helvetica';
  // NotoSans Latin/INR subset omits U+2264 (≤), U+2265 (≥), and U+2192 (→)
  const cleanText = (text: string) =>
    useUnicode
      ? text.replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/→/g, '->')
      : sanitizeAsciiFallback(text);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const maxWidth = pageWidth - margin * 2;
  const footerReserved = 16;
  const maxContentY = pageHeight - footerReserved;
  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > maxContentY) {
      doc.addPage();
      y = 18;
    }
  };

  const measureWrappedHeight = (
    text: string,
    fontSize: number,
    fontStyle: 'normal' | 'bold' = 'normal',
    lineHeight = 4.7,
    widthOverride?: number
  ): number => {
    doc.setFont(fontFamily, fontStyle);
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(cleanText(text), widthOverride ?? maxWidth) as string[];
    return lines.length * lineHeight;
  };

  const addSectionHeading = (title: string, minFollowingHeight = 16) => {
    const headingHeight = 6.8;
    ensureSpace(headingHeight + minFollowingHeight);
    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 30, 54);
    doc.text(cleanText(title), margin, y);
    y += 1.8;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  const addWrappedText = (
    text: string,
    fontSize: number,
    color: [number, number, number] = [51, 65, 85],
    fontStyle: 'normal' | 'bold' = 'normal',
    lineHeight = 4.9,
    xOffset = 0,
    widthOverride?: number
  ) => {
    doc.setFont(fontFamily, fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const availW = widthOverride ?? maxWidth - xOffset;
    const lines = doc.splitTextToSize(cleanText(text), availW) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 1);
      doc.text(line, margin + xOffset, y);
      y += lineHeight;
    }
  };

  // Top Header Band
  doc.setFillColor(15, 30, 54);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(255, 255, 255);
  doc.text(cleanText('AttritionLens — HR Attrition Story Desk'), margin, 11.5);

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const subtitleText = cleanText(
    `Executive Decision Brief  |  Source: ${datasetMeta.sourceType} (${datasetMeta.name}, ${fmtNum(datasetMeta.recordCount)} total rows)  |  Generated: ${makeFileStamp()}`
  );
  const subtitleLines = doc.splitTextToSize(subtitleText, maxWidth) as string[];
  subtitleLines.slice(0, 2).forEach((line, idx) => {
    doc.text(line, margin, 18.5 + idx * 4.2);
  });

  y = 36;

  // Active Filter Scope Banner
  const filterScopeStr = cleanText(`Active Filter Scope (${fmtNum(analytics.totalHeadcount)} records): ${formatActiveFiltersText(filters)}`);
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(8.5);
  const filterLines = doc.splitTextToSize(filterScopeStr, maxWidth - 8) as string[];
  const filterBoxH = Math.max(9.5, filterLines.length * 4.3 + 5);
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, y, maxWidth, filterBoxH, 'FD');
  doc.setTextColor(30, 41, 59);
  filterLines.forEach((line, idx) => {
    doc.text(line, margin + 4, y + 5.5 + idx * 4.3);
  });
  y += filterBoxH + 6;

  // Headline Finding
  addWrappedText('HEADLINE FINDING', 8.5, [43, 91, 132], 'bold', 4.2);
  addWrappedText(analytics.story.headlineFinding, 12, [15, 30, 54], 'bold', 5.8);
  y += 4;

  // 4-Column KPI Grid
  ensureSpace(24);
  const kpiCards = [
    { label: 'Total Headcount', val: fmtNum(analytics.totalHeadcount) },
    { label: 'Total Exits', val: fmtNum(analytics.totalExits) },
    { label: 'Overall Attrition Rate', val: fmtPct(analytics.attritionRate) },
    {
      label: 'Avg Tenure (Leavers)',
      val: analytics.avgTenureLeavers !== null ? `${analytics.avgTenureLeavers.toFixed(2)} yrs` : 'N/A',
    },
  ];
  const cardGap = 3;
  const cardW = (maxWidth - cardGap * 3) / 4;
  kpiCards.forEach((card, i) => {
    const x = margin + i * (cardW + cardGap);
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(255, 255, 255);
    doc.rect(x, y, cardW, 18.5, 'FD');

    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    doc.text(cleanText(card.label), x + 3, y + 6);

    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 30, 54);
    doc.text(cleanText(card.val), x + 3, y + 13.8);
  });
  y += 23;

  // Secondary Exit Split Summary
  addWrappedText(
    `Voluntary Exits: ${fmtNum(analytics.voluntaryExits)} (${fmtPct(analytics.voluntaryShareOfExits)} of exits; ${fmtPct(analytics.voluntaryAttritionRateOfHeadcount)} of headcount)  |  Involuntary Exits: ${fmtNum(analytics.involuntaryExits)} (${fmtPct(analytics.involuntaryShareOfExits)} of exits)  |  High-Performer Exits (Rating 4–5): ${fmtNum(analytics.highPerformers.exits)} of ${fmtNum(analytics.highPerformers.headcount)} (${fmtPct(analytics.highPerformers.attritionRate)})`,
    8.3,
    [71, 85, 105],
    'normal',
    4.3
  );
  y += 5;

  // 1. Context
  const firstContextH =
    analytics.story.contextParagraphs.length > 0
      ? measureWrappedHeight(analytics.story.contextParagraphs[0], 9.2, 'normal', 4.7) + 2
      : 16;
  addSectionHeading('1. CONTEXT — WHAT HAPPENED?', firstContextH);
  for (const para of analytics.story.contextParagraphs) {
    addWrappedText(para, 9.2, [51, 65, 85], 'normal', 4.7);
    y += 1.8;
  }
  y += 3;

  // 2. Insight
  const firstInsightH =
    analytics.story.insightParagraphs.length === 0
      ? measureWrappedHeight(analytics.story.limitationMessage, 9.2, 'normal', 4.7) + 2
      : measureWrappedHeight(analytics.story.insightParagraphs[0], 9.2, 'normal', 4.7) + 2;
  addSectionHeading('2. INSIGHT — WHY DOES IT MATTER?', firstInsightH);
  if (analytics.story.insightParagraphs.length === 0) {
    addWrappedText(analytics.story.limitationMessage, 9.2, [180, 83, 9], 'normal', 4.7);
    y += 2;
  } else {
    for (const para of analytics.story.insightParagraphs) {
      addWrappedText(para, 9.2, [51, 65, 85], 'normal', 4.7);
      y += 1.8;
    }
  }
  y += 2;

  // Compact Compensation & Manager Rating Snapshot Table (verifies ₹ and Manager Rating bands cleanly)
  ensureSpace(34);
  const compPeak = analytics.drivers.compensation.buckets
    .filter((b) => b.headcount > 0)
    .map((b) => `${b.label}: ${fmtPct(b.attritionRate)} (${b.exits}/${fmtNum(b.headcount)})`)
    .join('   ·   ');
  const mgrSummary = analytics.drivers.managerRating.buckets
    .filter((b) => b.headcount > 0)
    .map((b) => `${b.label}: ${fmtPct(b.attritionRate)} (${b.exits}/${fmtNum(b.headcount)})`)
    .join('   ·   ');

  const snapLinesComp = doc.splitTextToSize(cleanText(`Salary Bands: ${compPeak || 'N/A'}`), maxWidth - 8) as string[];
  const snapLinesMgr = doc.splitTextToSize(cleanText(`Manager Ratings: ${mgrSummary || 'N/A'}`), maxWidth - 8) as string[];
  const snapH = 7 + (snapLinesComp.length + snapLinesMgr.length) * 4.2;

  ensureSpace(snapH + 4);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.rect(margin, y, maxWidth, snapH, 'FD');
  let snapY = y + 5;
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  for (const line of snapLinesComp) {
    doc.text(line, margin + 4, snapY);
    snapY += 4.2;
  }
  snapY += 1;
  for (const line of snapLinesMgr) {
    doc.text(line, margin + 4, snapY);
    snapY += 4.2;
  }
  y += snapH + 6;

  // 3. Three Prioritised HR Actions (pre-measure cards so section heading stays attached to Priority 1)
  const innerPad = 4;
  const innerW = maxWidth - innerPad * 2;
  const lh = 4.3;

  const measuredCards = analytics.story.insufficientData
    ? []
    : analytics.story.recommendations.map((rec) => {
        const fields: { text: string; size: number; style: 'normal' | 'bold'; color: [number, number, number] }[] = [
          {
            text: `Priority ${rec.priority}: ${rec.title}`,
            size: 9.8,
            style: 'bold',
            color: [15, 30, 54],
          },
          {
            text: `Business Problem: ${rec.problem}`,
            size: 8.6,
            style: 'normal',
            color: [30, 41, 59],
          },
          {
            text: `Dataset Evidence: ${rec.evidence}`,
            size: 8.6,
            style: 'normal',
            color: [30, 41, 59],
          },
          {
            text: `Specific HR Intervention: ${rec.intervention}`,
            size: 8.6,
            style: 'normal',
            color: [30, 41, 59],
          },
          {
            text: `Prioritisation Rationale: ${rec.rationale}`,
            size: 8.4,
            style: 'normal',
            color: [71, 85, 105],
          },
          {
            text: `Owner: ${rec.owner}  |  KPI: ${rec.kpi}  |  Cadence: ${rec.reviewFrequency}`,
            size: 8.2,
            style: 'normal',
            color: [71, 85, 105],
          },
          {
            text: rec.proposedTarget,
            size: 8.4,
            style: 'bold',
            color: [21, 128, 61],
          },
        ];

        const measured = fields.map((f) => {
          doc.setFont(fontFamily, f.style);
          doc.setFontSize(f.size);
          const lines = doc.splitTextToSize(cleanText(f.text), innerW) as string[];
          return { ...f, lines };
        });
        const totalLines = measured.reduce((sum, item) => sum + item.lines.length, 0);
        const cardHeight = innerPad * 2 + totalLines * lh + (measured.length - 1) * 1.4;
        return { measured, cardHeight };
      });

  const firstActionBlockHeight = analytics.story.insufficientData
    ? measureWrappedHeight(`Analytical Limitation: ${analytics.story.limitationMessage}`, 9.2, 'bold', 4.7) + 4
    : (measuredCards[0]?.cardHeight ?? 20) + 4;

  if (!analytics.story.insufficientData && measuredCards.length > 0 && doc.getNumberOfPages() === 1) {
    doc.addPage();
    y = 18;
  }

  addSectionHeading('3. RECOMMENDED ACTIONS — WHAT SHOULD HR DO NEXT?', firstActionBlockHeight);

  if (analytics.story.insufficientData) {
    addWrappedText(`Analytical Limitation: ${analytics.story.limitationMessage}`, 9.2, [180, 83, 9], 'bold', 4.7);
  } else {
    for (const { measured, cardHeight } of measuredCards) {
      ensureSpace(cardHeight + 4);

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, maxWidth, cardHeight, 'FD');

      let cardY = y + innerPad + 3.2;
      for (const item of measured) {
        doc.setFont(fontFamily, item.style);
        doc.setFontSize(item.size);
        doc.setTextColor(item.color[0], item.color[1], item.color[2]);
        for (const line of item.lines) {
          doc.text(line, margin + innerPad, cardY);
          cardY += lh;
        }
        cardY += 1.4;
      }

      y += cardHeight + 4.5;
    }
  }

  // Methodology & Ethics Disclosure
  const sourceNote = datasetMeta.isDefault
    ? 'Built-in dataset consists of 1,200 synthetic employee records for HR business storytelling.'
    : `Analysis reflects the uploaded dataset "${datasetMeta.name}" (${fmtNum(datasetMeta.recordCount)} records).`;
  const methodologyText = `Methodology & Ethical Note: Attrition Rate = (Exits in subgroup ÷ Headcount in subgroup) × 100. Voluntary exit share measures voluntary exits as a percentage of total exits, distinct from voluntary attrition of headcount. ${sourceNote} Observed patterns reflect cohort associations rather than proven causation, and demographic/performance fields are never used for individual employment decisions.`;
  const methodologyH = measureWrappedHeight(methodologyText, 7.8, 'normal', 3.9);
  ensureSpace(methodologyH + 6.5);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4.5;
  addWrappedText(methodologyText, 7.8, [100, 116, 139], 'normal', 3.9);

  // Page numbers in footer of every page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      cleanText(`AttritionLens — HR Attrition Story Desk  |  ${datasetMeta.name}`),
      margin,
      pageHeight - 7.5
    );
    doc.text(`Page ${p} of ${pageCount}`, pageWidth - margin, pageHeight - 7.5, { align: 'right' });
  }

  doc.save(`AttritionLens_Business_Story_${makeFileStamp()}.pdf`);
}
