import {
  ActionRecommendation,
  AnalyticsSummary,
  AttritionStory,
  DriverAnalysis,
  DriverBucket,
  EmployeeRecord,
  ExitReasonMetric,
  FilterState,
  HighPerformerSummary,
  MatrixCell,
  SubgroupMetric,
} from '../types/hr';

export const INITIAL_FILTERS: FilterState = {
  departments: [],
  jobLevels: [],
  locations: [],
  attritionStatus: 'All',
  exitType: 'All',
  performanceRatings: [],
  overtime: 'All',
};

export function pct(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Number(((numerator / denominator) * 100).toFixed(1));
}

export function fmtPct(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function fmtNum(value: number): string {
  return value.toLocaleString('en-IN');
}

export function applyFilters(records: EmployeeRecord[], filters: FilterState): EmployeeRecord[] {
  return records.filter((rec) => {
    if (filters.departments.length > 0 && !filters.departments.includes(rec.Department)) {
      return false;
    }
    if (filters.jobLevels.length > 0 && !filters.jobLevels.includes(rec.Job_Level)) {
      return false;
    }
    if (filters.locations.length > 0 && !filters.locations.includes(rec.Location)) {
      return false;
    }
    if (filters.attritionStatus !== 'All' && rec.Attrition !== filters.attritionStatus) {
      return false;
    }
    if (filters.exitType !== 'All') {
      if (rec.Attrition !== 'Yes' || rec.Exit_Type !== filters.exitType) {
        return false;
      }
    }
    if (filters.performanceRatings.length > 0 && !filters.performanceRatings.includes(rec.Performance_Rating)) {
      return false;
    }
    if (filters.overtime !== 'All' && rec.Overtime !== filters.overtime) {
      return false;
    }
    return true;
  });
}

function computeSubgroups(
  records: EmployeeRecord[],
  keyFn: (r: EmployeeRecord) => string,
  sortMode: 'rate_desc' | 'natural_level' = 'rate_desc'
): SubgroupMetric[] {
  const map = new Map<string, EmployeeRecord[]>();
  for (const r of records) {
    const key = keyFn(r);
    const list = map.get(key);
    if (list) list.push(r);
    else map.set(key, [r]);
  }

  const metrics: SubgroupMetric[] = [];
  for (const [label, group] of map.entries()) {
    const headcount = group.length;
    const leavers = group.filter((g) => g.Attrition === 'Yes');
    const exits = leavers.length;
    const retained = headcount - exits;
    const voluntaryExits = leavers.filter((g) => g.Exit_Type === 'Voluntary').length;
    const involuntaryExits = leavers.filter((g) => g.Exit_Type === 'Involuntary').length;
    const avgTenureLeavers =
      exits > 0
        ? Number((leavers.reduce((acc, r) => acc + r.Tenure_Years, 0) / exits).toFixed(2))
        : null;

    metrics.push({
      label,
      headcount,
      exits,
      retained,
      attritionRate: pct(exits, headcount),
      voluntaryExits,
      involuntaryExits,
      avgTenureLeavers,
    });
  }

  if (sortMode === 'natural_level') {
    metrics.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  } else {
    metrics.sort((a, b) => b.attritionRate - a.attritionRate || b.exits - a.exits);
  }

  return metrics;
}

function computeExitReasons(leavers: EmployeeRecord[]): ExitReasonMetric[] {
  const totalExits = leavers.length;
  const map = new Map<string, { count: number; vol: number; inv: number }>();

  for (const r of leavers) {
    const reason = r.Exit_Reason || 'Unspecified';
    const curr = map.get(reason) || { count: 0, vol: 0, inv: 0 };
    curr.count += 1;
    if (r.Exit_Type === 'Voluntary') curr.vol += 1;
    if (r.Exit_Type === 'Involuntary') curr.inv += 1;
    map.set(reason, curr);
  }

  return Array.from(map.entries())
    .map(([reason, vals]) => ({
      reason,
      count: vals.count,
      percentOfExits: pct(vals.count, totalExits),
      voluntaryCount: vals.vol,
      involuntaryCount: vals.inv,
    }))
    .sort((a, b) => b.count - a.count);
}

function buildBuckets(
  records: EmployeeRecord[],
  bucketOrder: string[],
  bucketFn: (r: EmployeeRecord) => string
): DriverBucket[] {
  const map = new Map<string, EmployeeRecord[]>();
  for (const label of bucketOrder) {
    map.set(label, []);
  }
  for (const r of records) {
    const label = bucketFn(r);
    const list = map.get(label);
    if (list) list.push(r);
    else map.set(label, [r]);
  }

  return Array.from(map.entries()).map(([label, group]) => {
    const headcount = group.length;
    const leavers = group.filter((g) => g.Attrition === 'Yes');
    const exits = leavers.length;
    const voluntaryExits = leavers.filter((g) => g.Exit_Type === 'Voluntary').length;
    return {
      label,
      headcount,
      exits,
      attritionRate: pct(exits, headcount),
      voluntaryExits,
    };
  });
}

function analyzeDrivers(records: EmployeeRecord[], overallRate: number) {
  // 1. Overtime
  const otBuckets = buildBuckets(records, ['Yes', 'No'], (r) => r.Overtime).map((b) => ({
    ...b,
    label: b.label === 'Yes' ? 'Overtime: Yes' : 'Overtime: No',
  }));
  const otYes = otBuckets[0];
  const otNo = otBuckets[1];
  const otSpread = Number((otYes.attritionRate - otNo.attritionRate).toFixed(1));
  const overtime: DriverAnalysis = {
    id: 'overtime',
    title: '1. Overtime & Workload Pressure',
    subtitle: 'Comparison of attrition rates between regular overtime and standard-hour cohorts.',
    buckets: otBuckets,
    highlightLabel: otYes.attritionRate >= otNo.attritionRate ? otYes.label : otNo.label,
    spreadPct: Math.abs(otSpread),
    narrative:
      otYes.headcount > 0 && otNo.headcount > 0
        ? otSpread > 0
          ? `Employees working regular overtime (${fmtNum(otYes.headcount)} staff, ${otYes.exits} exits) recorded a ${fmtPct(otYes.attritionRate)} attrition rate compared with ${fmtPct(otNo.attritionRate)} among non-overtime staff (${fmtNum(otNo.headcount)} staff, ${otNo.exits} exits)—a ${otSpread.toFixed(1)} percentage-point elevation associated with sustained workload intensity.`
          : `Non-overtime staff recorded ${fmtPct(otNo.attritionRate)} attrition (${otNo.exits} of ${fmtNum(otNo.headcount)}) compared with ${fmtPct(otYes.attritionRate)} for overtime staff (${otYes.exits} of ${fmtNum(otYes.headcount)}), indicating exits in this cohort are not concentrated in overtime roles.`
        : 'Only one overtime category is present in the current filter selection, preventing an overtime-vs-standard comparison.',
  };

  // 2. Job Satisfaction
  const satBuckets = buildBuckets(records, ['1', '2', '3', '4', '5'], (r) => String(r.Job_Satisfaction)).map(
    (b) => ({
      ...b,
      label: `Score ${b.label}`,
    })
  );
  const activeSat = satBuckets.filter((b) => b.headcount > 0);
  const peakSat = [...activeSat].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const lowSatGroup = records.filter((r) => r.Job_Satisfaction <= 2);
  const highSatGroup = records.filter((r) => r.Job_Satisfaction >= 4);
  const lowSatRate = pct(lowSatGroup.filter((r) => r.Attrition === 'Yes').length, lowSatGroup.length);
  const highSatRate = pct(highSatGroup.filter((r) => r.Attrition === 'Yes').length, highSatGroup.length);
  const jobSatisfaction: DriverAnalysis = {
    id: 'jobSatisfaction',
    title: '2. Job Satisfaction (1–5 Scale)',
    subtitle: 'Attrition rate across self-reported satisfaction levels (1 = Very Low, 5 = Very High).',
    buckets: satBuckets,
    highlightLabel: peakSat?.label || 'N/A',
    spreadPct: Number(Math.abs(lowSatRate - highSatRate).toFixed(1)),
    narrative:
      lowSatGroup.length > 0 && highSatGroup.length > 0
        ? `Employees reporting low satisfaction (scores 1–2; ${fmtNum(lowSatGroup.length)} staff) show an attrition rate of ${fmtPct(lowSatRate)} versus ${fmtPct(highSatRate)} among highly satisfied employees (scores 4–5; ${fmtNum(highSatGroup.length)} staff). ${peakSat ? `${peakSat.label} exhibits the highest group rate at ${fmtPct(peakSat.attritionRate)} (${peakSat.exits} of ${peakSat.headcount}).` : ''}`
        : `Within this selection, ${peakSat ? `${peakSat.label} shows an attrition rate of ${fmtPct(peakSat.attritionRate)} (${peakSat.exits} exits across ${fmtNum(peakSat.headcount)} employees)` : 'insufficient variation exists across satisfaction scores'}.`,
  };

  // 3. Manager Rating
  const mgrBuckets = buildBuckets(records, ['1', '2', '3', '4', '5'], (r) => String(r.Manager_Rating)).map(
    (b) => ({
      ...b,
      label: `Rating ${b.label}`,
    })
  );
  const activeMgr = mgrBuckets.filter((b) => b.headcount > 0);
  const peakMgr = [...activeMgr].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const lowMgrGroup = records.filter((r) => r.Manager_Rating <= 2);
  const highMgrGroup = records.filter((r) => r.Manager_Rating >= 4);
  const lowMgrRate = pct(lowMgrGroup.filter((r) => r.Attrition === 'Yes').length, lowMgrGroup.length);
  const highMgrRate = pct(highMgrGroup.filter((r) => r.Attrition === 'Yes').length, highMgrGroup.length);
  const managerRating: DriverAnalysis = {
    id: 'managerRating',
    title: '3. Manager Effectiveness Rating (1–5)',
    subtitle: 'Association between employee-rated manager support and turnover rates.',
    buckets: mgrBuckets,
    highlightLabel: peakMgr?.label || 'N/A',
    spreadPct: Number(Math.abs(lowMgrRate - highMgrRate).toFixed(1)),
    narrative:
      lowMgrGroup.length > 0 && highMgrGroup.length > 0
        ? `Low manager ratings (1–2; ${fmtNum(lowMgrGroup.length)} staff) correspond to a ${fmtPct(lowMgrRate)} attrition rate, compared with ${fmtPct(highMgrRate)} where manager ratings are strong (4–5; ${fmtNum(highMgrGroup.length)} staff). ${peakMgr ? `${peakMgr.label} records the steepest exit rate at ${fmtPct(peakMgr.attritionRate)} (${peakMgr.exits} exits).` : ''}`
        : `In the selected cohort, ${peakMgr ? `${peakMgr.label} has the highest exit rate at ${fmtPct(peakMgr.attritionRate)} (${peakMgr.exits} of ${fmtNum(peakMgr.headcount)})` : 'manager rating variance is limited'}.`,
  };

  // 4. Compensation (Annual_CTC_Lakh)
  const compOrder = ['Under ₹5L', '₹5L – ₹9.9L', '₹10L – ₹17.9L', '₹18L+'];
  const compBuckets = buildBuckets(records, compOrder, (r) => {
    if (r.Annual_CTC_Lakh < 5) return 'Under ₹5L';
    if (r.Annual_CTC_Lakh < 10) return '₹5L – ₹9.9L';
    if (r.Annual_CTC_Lakh < 18) return '₹10L – ₹17.9L';
    return '₹18L+';
  });
  const activeComp = compBuckets.filter((b) => b.headcount > 0);
  const peakComp = [...activeComp].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const lowComp = [...activeComp].sort((a, b) => a.attritionRate - b.attritionRate)[0];
  const compensation: DriverAnalysis = {
    id: 'compensation',
    title: '4. Compensation Bands (Annual CTC)',
    subtitle: 'Attrition comparison across salary tiers in INR Lakhs (contextualised with role seniority).',
    buckets: compBuckets,
    highlightLabel: peakComp?.label || 'N/A',
    spreadPct: peakComp && lowComp ? Number((peakComp.attritionRate - lowComp.attritionRate).toFixed(1)) : 0,
    narrative:
      peakComp && lowComp && activeComp.length > 1
        ? `The ${peakComp.label} band records the highest attrition rate at ${fmtPct(peakComp.attritionRate)} (${peakComp.exits} of ${fmtNum(peakComp.headcount)} staff), while ${lowComp.label} shows the lowest at ${fmtPct(lowComp.attritionRate)} (${lowComp.exits} of ${fmtNum(lowComp.headcount)}). Because CTC bands closely track job levels and tenure, pay differences reflect role-mix and market mobility rather than proving low pay alone causes exits.`
        : `Within the current filter, ${peakComp ? `${peakComp.label} shows an attrition rate of ${fmtPct(peakComp.attritionRate)} (${peakComp.exits} of ${fmtNum(peakComp.headcount)})` : 'compensation data is concentrated in a single band'}.`,
  };

  // 5. Tenure
  const tenureOrder = ['< 1 yr', '1 – 2.9 yrs', '3 – 4.9 yrs', '5+ yrs'];
  const tenureBuckets = buildBuckets(records, tenureOrder, (r) => {
    if (r.Tenure_Years < 1) return '< 1 yr';
    if (r.Tenure_Years < 3) return '1 – 2.9 yrs';
    if (r.Tenure_Years < 5) return '3 – 4.9 yrs';
    return '5+ yrs';
  });
  const activeTen = tenureBuckets.filter((b) => b.headcount > 0);
  const peakTen = [...activeTen].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const lowTen = [...activeTen].sort((a, b) => a.attritionRate - b.attritionRate)[0];
  const tenure: DriverAnalysis = {
    id: 'tenure',
    title: '5. Employee Tenure Cohorts',
    subtitle: 'Attrition rates segmented by completed years of organisational service.',
    buckets: tenureBuckets,
    highlightLabel: peakTen?.label || 'N/A',
    spreadPct: peakTen && lowTen ? Number((peakTen.attritionRate - lowTen.attritionRate).toFixed(1)) : 0,
    narrative:
      peakTen && lowTen && activeTen.length > 1
        ? `Turnover is most pronounced in the ${peakTen.label} cohort at ${fmtPct(peakTen.attritionRate)} (${peakTen.exits} exits among ${fmtNum(peakTen.headcount)} employees), compared with ${fmtPct(lowTen.attritionRate)} in the ${lowTen.label} group. Early-tenure peaks often signal onboarding or role-expectation friction, whereas mid-tenure spikes point to external career progression pull.`
        : `In this view, ${peakTen ? `the ${peakTen.label} tenure cohort records ${fmtPct(peakTen.attritionRate)} attrition (${peakTen.exits} of ${fmtNum(peakTen.headcount)})` : 'tenure variance is limited'}.`,
  };

  // 6. Promotion Gap
  const promoOrder = ['< 1 yr', '1 – 1.9 yrs', '2 – 3.9 yrs', '4+ yrs'];
  const promoBuckets = buildBuckets(records, promoOrder, (r) => {
    if (r.Years_Since_Promotion < 1) return '< 1 yr';
    if (r.Years_Since_Promotion < 2) return '1 – 1.9 yrs';
    if (r.Years_Since_Promotion < 4) return '2 – 3.9 yrs';
    return '4+ yrs';
  });
  const activePromo = promoBuckets.filter((b) => b.headcount > 0);
  const peakPromo = [...activePromo].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const lowPromo = [...activePromo].sort((a, b) => a.attritionRate - b.attritionRate)[0];
  const promotionGap: DriverAnalysis = {
    id: 'promotionGap',
    title: '6. Promotion Gap (Years Since Last Promotion)',
    subtitle: 'Exit patterns across time elapsed since last role elevation or band change.',
    buckets: promoBuckets,
    highlightLabel: peakPromo?.label || 'N/A',
    spreadPct: peakPromo && lowPromo ? Number((peakPromo.attritionRate - lowPromo.attritionRate).toFixed(1)) : 0,
    narrative:
      peakPromo && lowPromo && activePromo.length > 1
        ? `The ${peakPromo.label} promotion-gap category shows the highest attrition rate at ${fmtPct(peakPromo.attritionRate)} (${peakPromo.exits} of ${fmtNum(peakPromo.headcount)} staff), versus ${fmtPct(lowPromo.attritionRate)} for ${lowPromo.label} (overall average: ${fmtPct(overallRate)}). This pattern highlights how career stagnation or delayed progression can accompany higher mobility.`
        : `Within the current filter, ${peakPromo ? `${peakPromo.label} records ${fmtPct(peakPromo.attritionRate)} attrition (${peakPromo.exits} of ${fmtNum(peakPromo.headcount)})` : 'promotion gap data is concentrated in a single band'}.`,
  };

  return {
    overtime,
    jobSatisfaction,
    managerRating,
    compensation,
    tenure,
    promotionGap,
  };
}

function analyzeHighPerformers(records: EmployeeRecord[], totalExits: number): HighPerformerSummary {
  const hpRecords = records.filter((r) => r.Performance_Rating >= 4);
  const nonHpRecords = records.filter((r) => r.Performance_Rating < 4);
  const hpLeavers = hpRecords.filter((r) => r.Attrition === 'Yes');
  const nonHpLeavers = nonHpRecords.filter((r) => r.Attrition === 'Yes');

  const hpExits = hpLeavers.length;
  const hpAttritionRate = pct(hpExits, hpRecords.length);
  const nonHpAttritionRate = pct(nonHpLeavers.length, nonHpRecords.length);
  const shareOfTotalExits = pct(hpExits, totalExits);
  const voluntaryExits = hpLeavers.filter((r) => r.Exit_Type === 'Voluntary').length;
  const involuntaryExits = hpLeavers.filter((r) => r.Exit_Type === 'Involuntary').length;
  const voluntaryShareOfHpExits = pct(voluntaryExits, hpExits);
  const avgTenureLeavers =
    hpExits > 0 ? Number((hpLeavers.reduce((acc, r) => acc + r.Tenure_Years, 0) / hpExits).toFixed(2)) : null;

  const exitReasons = computeExitReasons(hpLeavers);
  const byDepartment = computeSubgroups(hpRecords, (r) => r.Department, 'rate_desc');
  const byJobLevel = computeSubgroups(hpRecords, (r) => r.Job_Level, 'natural_level');

  const topReason = exitReasons[0];
  const secondReason = exitReasons[1];
  const topReasonText = topReason
    ? secondReason
      ? `${topReason.reason} (${topReason.count} exits, ${fmtPct(topReason.percentOfExits)}) followed by ${secondReason.reason} (${secondReason.count} exits, ${fmtPct(secondReason.percentOfExits)})`
      : `${topReason.reason} (${topReason.count} exits, ${fmtPct(topReason.percentOfExits)})`
    : 'No high-performer exits recorded in the selected dataset';

  const continuityNarrative =
    hpExits > 0
      ? `High-performing employees (Performance Rating 4–5) represent ${fmtPct(pct(hpRecords.length, records.length))} of the selected workforce (${fmtNum(hpRecords.length)} staff) and account for ${fmtNum(hpExits)} exits (${fmtPct(shareOfTotalExits)} of all exits, with ${fmtPct(voluntaryShareOfHpExits)} voluntary). Losing proven top contributors erodes institutional memory, slows project delivery, raises replacement recruiting cost, and places heavier mentoring and execution load on remaining teams.`
      : 'Zero high-performer exits (Performance Rating 4–5) are present in the current filtered segment.';

  return {
    headcount: hpRecords.length,
    shareOfWorkforce: pct(hpRecords.length, records.length),
    exits: hpExits,
    attritionRate: hpAttritionRate,
    nonHpHeadcount: nonHpRecords.length,
    nonHpExits: nonHpLeavers.length,
    nonHpAttritionRate,
    shareOfTotalExits,
    voluntaryExits,
    involuntaryExits,
    voluntaryShareOfHpExits,
    avgTenureLeavers,
    exitReasons,
    byDepartment,
    byJobLevel,
    topReasonText,
    continuityNarrative,
  };
}

function buildStoryAndRecommendations(
  summary: Omit<AnalyticsSummary, 'story'>,
  filters: FilterState
): AttritionStory {
  const {
    totalHeadcount,
    totalExits,
    attritionRate,
    voluntaryExits,
    involuntaryExits,
    voluntaryShareOfExits,
    involuntaryShareOfExits,
    avgTenureLeavers,
    highestDept,
    lowestDept,
    attentionDepts,
    highestJobLevel,
    lowestJobLevel,
    highestLocation,
    lowestLocation,
    exitReasons,
    drivers,
    highPerformers,
  } = summary;

  const isInsufficient = totalHeadcount < 15 || totalExits < 3;
  const limitationMessage =
    totalHeadcount === 0
      ? 'No employee records match the current filter combination. Clear or broaden your filters to restore the analytical story.'
      : totalHeadcount < 15
        ? `Current filters narrow the sample to ${totalHeadcount} employee${totalHeadcount === 1 ? '' : 's'} (${totalExits} exit${totalExits === 1 ? '' : 's'}). Subgroup rates and statistical comparisons at this sample size are volatile and insufficient for strategic HR action prioritisation.`
        : `Only ${totalExits} exit${totalExits === 1 ? '' : 's'} occurred in the selected ${fmtNum(totalHeadcount)}-employee cohort. While descriptive counts are shown above, at least 3 exits are recommended before ranking organisational interventions.`;

  const isExitOnlyFilter = filters.attritionStatus === 'Yes' || filters.exitType !== 'All';

  // Scope label for headline
  const scopeParts: string[] = [];
  if (filters.departments.length === 1) scopeParts.push(filters.departments[0]);
  else if (filters.departments.length > 1) scopeParts.push(`${filters.departments.length} departments`);
  if (filters.locations.length === 1) scopeParts.push(filters.locations[0]);
  if (filters.jobLevels.length === 1) scopeParts.push(filters.jobLevels[0]);
  if (filters.exitType !== 'All') scopeParts.push(`${filters.exitType} exits`);
  else if (filters.attritionStatus === 'Yes') scopeParts.push('Exited cohort');
  const scopeLabel = scopeParts.length > 0 ? ` (${scopeParts.join(' · ')})` : '';

  const deptByExits = [...summary.byDepartment].sort((a, b) => b.exits - a.exits);
  const topExitCountDept = deptByExits[0] || null;
  const locByExits = [...summary.byLocation].sort((a, b) => b.exits - a.exits);
  const topExitCountLoc = locByExits[0] || null;

  let headlineFinding = '';
  if (totalHeadcount === 0) {
    headlineFinding = 'No matching employee records in the current filter selection.';
  } else if (totalExits === 0) {
    headlineFinding = `Attrition stands at 0.0% across ${fmtNum(totalHeadcount)} selected employees${scopeLabel}, with zero recorded separations.`;
  } else if (isExitOnlyFilter) {
    headlineFinding = topExitCountDept
      ? `The filtered exit cohort comprises ${fmtNum(totalExits)} separations${scopeLabel}, with ${topExitCountDept.label} accounting for the largest share (${topExitCountDept.exits} exits, ${fmtPct(pct(topExitCountDept.exits, totalExits))} of filtered exits).`
      : `The filtered exit cohort comprises ${fmtNum(totalExits)} separations${scopeLabel}.`;
  } else if (filters.departments.length === 1 && highestLocation) {
    headlineFinding = `${filters.departments[0]} attrition stands at ${fmtPct(attritionRate)} (${totalExits} of ${fmtNum(totalHeadcount)} employees), with ${highestLocation.label} recording the highest location rate at ${fmtPct(highestLocation.attritionRate)}.`;
  } else if (highestDept) {
    headlineFinding = `Employee attrition stands at ${fmtPct(attritionRate)}${scopeLabel}, with ${highestDept.label} recording the highest department rate at ${fmtPct(highestDept.attritionRate)}.`;
  } else {
    headlineFinding = `Employee attrition stands at ${fmtPct(attritionRate)}${scopeLabel} across ${fmtNum(totalHeadcount)} employees.`;
  }

  // Context – What Happened?
  const contextParagraphs: string[] = [];
  if (totalHeadcount > 0) {
    const exitSplitText =
      totalExits > 0
        ? `${fmtNum(voluntaryExits)} were voluntary exits (${fmtPct(voluntaryShareOfExits)} of all exits) and ${fmtNum(involuntaryExits)} were involuntary separations (${fmtPct(involuntaryShareOfExits)} of all exits), with leavers averaging ${avgTenureLeavers !== null ? `${avgTenureLeavers.toFixed(2)} years` : 'N/A'} of tenure.`
        : 'No exits were recorded within this selection.';

    contextParagraphs.push(
      `Across the selected population of ${fmtNum(totalHeadcount)} employees, ${fmtNum(totalExits)} employees exited the organisation, yielding an overall attrition rate of ${fmtPct(attritionRate)}. Of all recorded separations, ${exitSplitText}`
    );

    if (isExitOnlyFilter && totalExits > 0) {
      const shareParts: string[] = [];
      if (topExitCountDept) {
        shareParts.push(
          `By department, ${topExitCountDept.label} represents ${topExitCountDept.exits} exits (${fmtPct(pct(topExitCountDept.exits, totalExits))} of filtered exits)`
        );
      }
      if (topExitCountLoc) {
        shareParts.push(
          `and by location, ${topExitCountLoc.label} accounts for ${topExitCountLoc.exits} exits (${fmtPct(pct(topExitCountLoc.exits, totalExits))})`
        );
      }
      contextParagraphs.push(
        `Because the active filter restricts the cohort to exited employees only, subgroup attrition rates equal 100.0% by denominator design. ${shareParts.join(' ')}.`
      );
    } else {
      const hotspotParts: string[] = [];
      if (highestDept && lowestDept && summary.byDepartment.length > 1) {
        hotspotParts.push(
          `By department, ${highestDept.label} leads attrition at ${fmtPct(highestDept.attritionRate)} (${highestDept.exits} of ${fmtNum(highestDept.headcount)}), compared with ${lowestDept.label} at ${fmtPct(lowestDept.attritionRate)} (${lowestDept.exits} of ${fmtNum(lowestDept.headcount)})`
        );
      }
      if (highestJobLevel && lowestJobLevel && summary.byJobLevel.length > 1) {
        hotspotParts.push(
          `across job levels, ${highestJobLevel.label} shows the highest exit rate at ${fmtPct(highestJobLevel.attritionRate)} versus ${lowestJobLevel.label} at ${fmtPct(lowestJobLevel.attritionRate)}`
        );
      }
      if (highestLocation && lowestLocation && summary.byLocation.length > 1) {
        hotspotParts.push(
          `and across locations, ${highestLocation.label} records ${fmtPct(highestLocation.attritionRate)} compared with ${lowestLocation.label} at ${fmtPct(lowestLocation.attritionRate)}`
        );
      }
      if (hotspotParts.length > 0) {
        contextParagraphs.push(`${hotspotParts.join('; ')}.`);
      }
    }
  }

  // Insight – Why Does It Matter?
  const insightParagraphs: string[] = [];
  if (totalExits > 0) {
    const topReasons = exitReasons
      .slice(0, 3)
      .map((r) => `${r.reason} (${r.count} exits, ${fmtPct(r.percentOfExits)})`)
      .join(', ');

    const otYes = drivers.overtime.buckets[0];
    const otNo = drivers.overtime.buckets[1];
    const otClause =
      otYes && otNo && otYes.headcount > 0 && otNo.headcount > 0
        ? `Overtime cohorts show a ${fmtPct(otYes.attritionRate)} attrition rate versus ${fmtPct(otNo.attritionRate)} for non-overtime staff (${Math.abs(otYes.attritionRate - otNo.attritionRate).toFixed(1)} pp gap).`
        : '';

    insightParagraphs.push(
      `Exit concentration aligns with modifiable workplace experience factors rather than random turnover. ${otClause} Satisfaction and manager-effectiveness ratings both exhibit clear directional associations: ${drivers.jobSatisfaction.highlightLabel} marks the highest-attrition satisfaction group and ${drivers.managerRating.highlightLabel} marks the highest-attrition manager-rating tier.`
    );

    const hpClause =
      highPerformers.exits > 0
        ? `Crucially, ${fmtNum(highPerformers.exits)} high performers (Performance Rating 4–5) left—representing ${fmtPct(highPerformers.shareOfTotalExits)} of all exits at a ${fmtPct(highPerformers.attritionRate)} segment attrition rate, led by ${highPerformers.topReasonText}.`
        : 'High-performing staff (Rating 4–5) experienced zero exits in this selection.';

    insightParagraphs.push(
      `Career velocity and compensation structure show distinct mobility pockets: ${drivers.tenure.highlightLabel} tenure and ${drivers.promotionGap.highlightLabel} promotion-gap cohorts record elevated exit rates, while compensation attrition peaks in ${drivers.compensation.highlightLabel}. ${hpClause} Overall, the leading recorded exit reasons are ${topReasons}.`
    );
  }

  // Three Prioritised HR Recommendations (dynamically ranked by empirical severity in current slice)
  const otYes = drivers.overtime.buckets[0] || { headcount: 0, exits: 0, attritionRate: 0, label: 'Overtime: Yes', voluntaryExits: 0 };
  const otNo = drivers.overtime.buckets[1] || { headcount: 0, exits: 0, attritionRate: 0, label: 'Overtime: No', voluntaryExits: 0 };
  const otGap = Math.max(0, Number((otYes.attritionRate - otNo.attritionRate).toFixed(1)));
  const otGapLow = (otGap * 0.6).toFixed(1);
  const otGapHigh = (otGap * 0.7).toFixed(1);
  const lowSat = recordsStatsLowSat(drivers.jobSatisfaction.buckets);

  const hpVoluntaryRate = pct(highPerformers.voluntaryExits, highPerformers.headcount);
  const hpVoluntaryTargetRate = Number((hpVoluntaryRate * 0.75).toFixed(1));
  const baselinePlusTwo = Number((attritionRate + 2).toFixed(1));

  const workloadSeverity = otGap * 1.6 + (otYes.attritionRate > attritionRate ? 12 : 4) + lowSat.rate * 0.4;
  const hpSeverity =
    highPerformers.exits * 1.4 +
    highPerformers.attritionRate * 1.2 +
    (highPerformers.attritionRate >= attritionRate ? 10 : 3);
  const deptSeverity =
    (highestDept ? highestDept.attritionRate * 1.5 : 0) +
    attentionDepts.length * 4 +
    (highestJobLevel ? highestJobLevel.attritionRate * 0.6 : 0);

  const attentionNames =
    attentionDepts.length > 0
      ? attentionDepts
          .slice(0, 3)
          .map((d) => `${d.label} (${fmtPct(d.attritionRate)})`)
          .join(', ')
      : highestDept
        ? `${highestDept.label} (${fmtPct(highestDept.attritionRate)})`
        : 'priority units';

  const topVoluntaryReason = exitReasons.find((r) => r.voluntaryCount > 0)?.reason || 'Career growth / Better pay';

  const candidateActions: Omit<ActionRecommendation, 'priority'>[] = [
    {
      pillarKey: 'workload',
      title: 'Workload Rebalancing & Overtime Experience Review',
      problem: `Elevated attrition observed among employees working regular overtime and cohorts reporting lower job satisfaction or work-life balance.`,
      evidence:
        otYes.headcount > 0 && otNo.headcount > 0
          ? `Overtime staff (${fmtNum(otYes.headcount)} employees, ${otYes.exits} exits) experienced ${fmtPct(otYes.attritionRate)} attrition compared with ${fmtPct(otNo.attritionRate)} for non-overtime staff (${otGap.toFixed(1)} pp higher); ${drivers.jobSatisfaction.highlightLabel} satisfaction records ${fmtPct(drivers.jobSatisfaction.buckets.find((b) => b.label === drivers.jobSatisfaction.highlightLabel)?.attritionRate || 0)} attrition.`
          : `Job satisfaction bucket ${drivers.jobSatisfaction.highlightLabel} records ${fmtPct(lowSat.rate)} attrition across ${fmtNum(lowSat.headcount)} staff.`,
      intervention:
        'Conduct a 60-day overtime audit in high-load teams, establish shift/capacity caps, redistribute peak deliverables, and pilot flexible scheduling or comp-time recovery policies.',
      rationale:
        'Workload intensity is an immediate, operationally controllable lever; moderating chronic overtime helps alleviate strain associated with elevated voluntary exits without waiting for annual compensation cycles.',
      owner: 'HR Business Partners (HRBP) & Workforce Operations',
      kpi: 'Overtime vs. non-overtime attrition gap (percentage points) & mean Job Satisfaction (1–5) in overtime cohorts',
      proposedTarget:
        otYes.headcount > 0 && otNo.headcount > 0 && otGap > 0
          ? `Proposed Target: Reduce the existing ${otGap.toFixed(1)} percentage-point attrition gap between overtime (${fmtPct(otYes.attritionRate)}) and non-overtime (${fmtPct(otNo.attritionRate)}) employees by 30%–40% within 2 quarters (6 months)—bringing the target gap to approximately ${otGapLow}–${otGapHigh} percentage points—and improve mean Job Satisfaction among overtime employees by +0.4 points.`
          : `Proposed Target: Maintain parity between overtime and non-overtime attrition rates within 2 quarters (6 months) and improve mean Job Satisfaction among overtime employees by +0.4 points.`,
      reviewFrequency: 'Monthly operational workload review · Quarterly executive pulse',
      severityScore: workloadSeverity,
    },
    {
      pillarKey: 'highPerformer',
      title: 'High-Performer Retention, Career Velocity & Manager Coaching',
      problem: `Loss of Rating 4–5 contributors threatening delivery continuity, institutional knowledge, and succession bench strength.`,
      evidence: `${fmtNum(highPerformers.exits)} high performers exited out of ${fmtNum(highPerformers.headcount)} (${fmtPct(highPerformers.attritionRate)} attrition rate, representing ${fmtPct(highPerformers.shareOfTotalExits)} of all exits; ${fmtPct(highPerformers.voluntaryShareOfHpExits)} voluntary). Leading recorded exit reasons: ${highPerformers.topReasonText}. Promotion-gap cohort ${drivers.promotionGap.highlightLabel} shows ${fmtPct(drivers.promotionGap.buckets.find((b) => b.label === drivers.promotionGap.highlightLabel)?.attritionRate || 0)} overall attrition.`,
      intervention:
        'Benchmark external pay competitiveness for critical Rating 4–5 roles, institute structured mid-year career-pathing and internal mobility check-ins for employees >2 years since promotion, and provide targeted coaching where manager ratings are ≤2.',
      rationale:
        'Retaining proven high performers yields the highest return on retention spend because replacement hiring, ramp-up time, and team productivity losses are disproportionately steep for top-tier talent.',
      owner: 'Talent Management, Total Rewards & L&D',
      kpi: 'Rating 4–5 voluntary attrition rate (% of Rating 4–5 headcount) & % of eligible high performers with documented growth plans',
      proposedTarget: `Proposed Target: Reduce Rating 4–5 voluntary attrition by 25% over 12 months—from the current ${fmtPct(hpVoluntaryRate)} baseline (${fmtNum(highPerformers.voluntaryExits)} voluntary exits across ${fmtNum(highPerformers.headcount)} Rating 4–5 employees) to ${fmtPct(hpVoluntaryTargetRate)}—and document career-growth plans for 100% of eligible high performers (>2 years since promotion).`,
      reviewFrequency: 'Quarterly Talent & Succession Review · Semi-annual growth-plan audit',
      severityScore: hpSeverity,
    },
    {
      pillarKey: 'department',
      title: 'Department & Location-Targeted Retention Taskforce',
      problem: `Concentrated turnover hotspots across specific business units, entry/mid-level roles, and regional hubs exceeding the ${fmtPct(attritionRate)} overall organisational attrition baseline.`,
      evidence: `${attentionNames} exceed the ${fmtPct(attritionRate)} overall organisational attrition baseline. ${highestJobLevel ? `${highestJobLevel.label} records the highest job-level rate (${fmtPct(highestJobLevel.attritionRate)}, ${highestJobLevel.exits} of ${fmtNum(highestJobLevel.headcount)})` : ''} and ${highestLocation ? `${highestLocation.label} leads location attrition (${fmtPct(highestLocation.attritionRate)})` : ''}. Top overall exit reason is ${topVoluntaryReason}.`,
      intervention:
        'Launch structured stay interviews and exit-interview theme audits in hotspot departments and locations, pairing frontline managers with HRBPs to resolve role-clarity, onboarding, and local supervisory friction.',
      rationale:
        'Uniform company-wide policies dilute HR resources; concentrating interventions on the highest-rate departments and levels focuses retention effort on the cohorts contributing disproportionately to overall exits.',
      owner: 'Regional HR Leads & Department Heads',
      kpi: 'Hotspot department attrition rate vs. overall organisational attrition baseline (%) & 90-day onboarding retention',
      proposedTarget: isExitOnlyFilter
        ? 'Proposed Target: Benchmark hotspot units against the full-workforce overall organisational attrition baseline (including active staff) and bring hotspot department attrition within 2.0 percentage points of baseline within 3 quarters (9 months).'
        : `Proposed Target: Bring hotspot department attrition within 2.0 percentage points of the ${fmtPct(attritionRate)} overall organisational attrition baseline (≤ ${fmtPct(Math.min(100, baselinePlusTwo))}) within 3 quarters (9 months).`,
      reviewFrequency: 'Monthly HRBP–Department Head Scorecard · Quarterly taskforce review',
      severityScore: deptSeverity,
    },
  ];

  const sortedActions = [...candidateActions]
    .sort((a, b) => b.severityScore - a.severityScore)
    .map((item, idx) => ({
      ...item,
      priority: (idx + 1) as 1 | 2 | 3,
    }));

  return {
    insufficientData: isInsufficient,
    limitationMessage,
    headlineFinding,
    contextParagraphs,
    insightParagraphs,
    recommendations: sortedActions,
  };
}

function recordsStatsLowSat(buckets: DriverBucket[]): { headcount: number; rate: number } {
  const low = buckets.slice(0, 2);
  const headcount = low.reduce((acc, b) => acc + b.headcount, 0);
  const exits = low.reduce((acc, b) => acc + b.exits, 0);
  return { headcount, rate: pct(exits, headcount) };
}

export function computeAnalytics(records: EmployeeRecord[], filters: FilterState): AnalyticsSummary {
  const totalHeadcount = records.length;
  const leavers = records.filter((r) => r.Attrition === 'Yes');
  const retained = records.filter((r) => r.Attrition === 'No');

  const totalExits = leavers.length;
  const retainedCount = retained.length;
  const attritionRate = pct(totalExits, totalHeadcount);

  const voluntaryExits = leavers.filter((r) => r.Exit_Type === 'Voluntary').length;
  const involuntaryExits = leavers.filter((r) => r.Exit_Type === 'Involuntary').length;
  const voluntaryShareOfExits = pct(voluntaryExits, totalExits);
  const involuntaryShareOfExits = pct(involuntaryExits, totalExits);
  const voluntaryAttritionRateOfHeadcount = pct(voluntaryExits, totalHeadcount);
  const involuntaryAttritionRateOfHeadcount = pct(involuntaryExits, totalHeadcount);

  const avgTenureLeavers =
    totalExits > 0
      ? Number((leavers.reduce((acc, r) => acc + r.Tenure_Years, 0) / totalExits).toFixed(2))
      : null;
  const avgTenureRetained =
    retainedCount > 0
      ? Number((retained.reduce((acc, r) => acc + r.Tenure_Years, 0) / retainedCount).toFixed(2))
      : null;

  const byDepartment = computeSubgroups(records, (r) => r.Department, 'rate_desc');
  const highestDept = byDepartment[0] || null;
  const lowestDept = byDepartment[byDepartment.length - 1] || null;
  const attentionDepts = byDepartment.filter((d) => d.attritionRate > attritionRate && d.exits > 0);

  const byJobLevel = computeSubgroups(records, (r) => r.Job_Level, 'natural_level');
  const jobLevelByRate = [...byJobLevel].sort((a, b) => b.attritionRate - a.attritionRate || b.exits - a.exits);
  const highestJobLevel = jobLevelByRate[0] || null;
  const lowestJobLevel = jobLevelByRate[jobLevelByRate.length - 1] || null;

  const byLocation = computeSubgroups(records, (r) => r.Location, 'rate_desc');
  const highestLocation = byLocation[0] || null;
  const lowestLocation = byLocation[byLocation.length - 1] || null;

  const jobLevels = byJobLevel.map((j) => j.label);
  const locations = [...byLocation].map((l) => l.label).sort((a, b) => a.localeCompare(b));
  const cells: MatrixCell[] = [];
  for (const jl of jobLevels) {
    for (const loc of locations) {
      const sub = records.filter((r) => r.Job_Level === jl && r.Location === loc);
      const subExits = sub.filter((r) => r.Attrition === 'Yes').length;
      cells.push({
        jobLevel: jl,
        location: loc,
        headcount: sub.length,
        exits: subExits,
        attritionRate: pct(subExits, sub.length),
      });
    }
  }

  const exitReasons = computeExitReasons(leavers);
  const drivers = analyzeDrivers(records, attritionRate);
  const highPerformers = analyzeHighPerformers(records, totalExits);

  const baseSummary: Omit<AnalyticsSummary, 'story'> = {
    totalHeadcount,
    totalExits,
    retainedCount,
    attritionRate,
    voluntaryExits,
    involuntaryExits,
    voluntaryShareOfExits,
    involuntaryShareOfExits,
    voluntaryAttritionRateOfHeadcount,
    involuntaryAttritionRateOfHeadcount,
    avgTenureLeavers,
    avgTenureRetained,
    byDepartment,
    highestDept,
    lowestDept,
    attentionDepts,
    byJobLevel,
    highestJobLevel,
    lowestJobLevel,
    byLocation,
    highestLocation,
    lowestLocation,
    jobLevelLocationMatrix: {
      jobLevels,
      locations,
      cells,
    },
    exitReasons,
    drivers,
    highPerformers,
  };

  return {
    ...baseSummary,
    story: buildStoryAndRecommendations(baseSummary, filters),
  };
}
