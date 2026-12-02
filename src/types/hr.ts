export interface EmployeeRecord {
  Employee_ID: string;
  Department: string;
  Job_Level: string;
  Location: string;
  Gender: string;
  Age: number;
  Tenure_Years: number;
  Annual_CTC_Lakh: number;
  Work_Mode: string;
  Commute_Minutes: number;
  Overtime: 'Yes' | 'No';
  Job_Satisfaction: number;
  Work_Life_Balance: number;
  Manager_Rating: number;
  Performance_Rating: number;
  Years_Since_Promotion: number;
  Training_Hours: number;
  Attrition: 'Yes' | 'No';
  Exit_Date: string;
  Exit_Type: 'Voluntary' | 'Involuntary' | '';
  Exit_Reason: string;
}

export interface DataDictionaryEntry {
  column: string;
  category: string;
  description: string;
}

export interface DatasetMeta {
  name: string;
  sheetName: string;
  recordCount: number;
  loadedAt: string;
  isDefault: boolean;
  sourceType: 'Built-in Synthetic Dataset' | 'Uploaded File';
}

export interface FilterState {
  departments: string[];
  jobLevels: string[];
  locations: string[];
  attritionStatus: 'All' | 'Yes' | 'No';
  exitType: 'All' | 'Voluntary' | 'Involuntary';
  performanceRatings: number[];
  overtime: 'All' | 'Yes' | 'No';
}

export interface SubgroupMetric {
  label: string;
  headcount: number;
  exits: number;
  retained: number;
  attritionRate: number;
  voluntaryExits: number;
  involuntaryExits: number;
  avgTenureLeavers: number | null;
}

export interface DriverBucket {
  label: string;
  headcount: number;
  exits: number;
  attritionRate: number;
  voluntaryExits: number;
}

export interface DriverAnalysis {
  id: 'overtime' | 'jobSatisfaction' | 'managerRating' | 'compensation' | 'tenure' | 'promotionGap';
  title: string;
  subtitle: string;
  buckets: DriverBucket[];
  narrative: string;
  highlightLabel: string;
  spreadPct: number;
}

export interface ExitReasonMetric {
  reason: string;
  count: number;
  percentOfExits: number;
  voluntaryCount: number;
  involuntaryCount: number;
}

export interface MatrixCell {
  jobLevel: string;
  location: string;
  headcount: number;
  exits: number;
  attritionRate: number;
}

export interface HighPerformerSummary {
  headcount: number;
  shareOfWorkforce: number;
  exits: number;
  attritionRate: number;
  nonHpHeadcount: number;
  nonHpExits: number;
  nonHpAttritionRate: number;
  shareOfTotalExits: number;
  voluntaryExits: number;
  involuntaryExits: number;
  voluntaryShareOfHpExits: number;
  avgTenureLeavers: number | null;
  exitReasons: ExitReasonMetric[];
  byDepartment: SubgroupMetric[];
  byJobLevel: SubgroupMetric[];
  topReasonText: string;
  continuityNarrative: string;
}

export interface ActionRecommendation {
  priority: 1 | 2 | 3;
  pillarKey: 'workload' | 'highPerformer' | 'department';
  title: string;
  problem: string;
  evidence: string;
  intervention: string;
  rationale: string;
  owner: string;
  kpi: string;
  proposedTarget: string;
  reviewFrequency: string;
  severityScore: number;
}

export interface AttritionStory {
  insufficientData: boolean;
  limitationMessage: string;
  headlineFinding: string;
  contextParagraphs: string[];
  insightParagraphs: string[];
  recommendations: ActionRecommendation[];
}

export interface AnalyticsSummary {
  totalHeadcount: number;
  totalExits: number;
  retainedCount: number;
  attritionRate: number;
  voluntaryExits: number;
  involuntaryExits: number;
  voluntaryShareOfExits: number;
  involuntaryShareOfExits: number;
  voluntaryAttritionRateOfHeadcount: number;
  involuntaryAttritionRateOfHeadcount: number;
  avgTenureLeavers: number | null;
  avgTenureRetained: number | null;
  byDepartment: SubgroupMetric[];
  highestDept: SubgroupMetric | null;
  lowestDept: SubgroupMetric | null;
  attentionDepts: SubgroupMetric[];
  byJobLevel: SubgroupMetric[];
  highestJobLevel: SubgroupMetric | null;
  lowestJobLevel: SubgroupMetric | null;
  byLocation: SubgroupMetric[];
  highestLocation: SubgroupMetric | null;
  lowestLocation: SubgroupMetric | null;
  jobLevelLocationMatrix: {
    jobLevels: string[];
    locations: string[];
    cells: MatrixCell[];
  };
  exitReasons: ExitReasonMetric[];
  drivers: {
    overtime: DriverAnalysis;
    jobSatisfaction: DriverAnalysis;
    managerRating: DriverAnalysis;
    compensation: DriverAnalysis;
    tenure: DriverAnalysis;
    promotionGap: DriverAnalysis;
  };
  highPerformers: HighPerformerSummary;
  story: AttritionStory;
}
