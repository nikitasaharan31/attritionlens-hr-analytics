import * as XLSX from 'xlsx';
import { DataDictionaryEntry, EmployeeRecord } from '../types/hr';

export const DEFAULT_DATASET_URL = '/assets/aistudio/HR_Attrition_Employee_Data_44ac881b.csv';
export const DEFAULT_DATASET_NAME = 'HR_Attrition_Dataset.xlsx';
export const DEFAULT_SHEET_NAME = 'Employee_Data';

export const DEFAULT_DATA_DICTIONARY: DataDictionaryEntry[] = [
  { column: 'Employee_ID', category: 'Profile', description: 'Unique synthetic employee identifier (e.g., EMP0001).' },
  { column: 'Department', category: 'Profile', description: 'Functional business unit (Sales, Operations, Technology, Customer Support, Marketing, Finance, HR).' },
  { column: 'Job_Level', category: 'Profile', description: 'Role seniority tier from L1 Entry through L4 Senior Manager.' },
  { column: 'Location', category: 'Profile', description: 'Primary office hub (Bengaluru, Gurugram, Hyderabad, Noida, Pune).' },
  { column: 'Gender', category: 'Profile', description: 'Demographic attribute (excluded from decision rules and individual judgements).' },
  { column: 'Age', category: 'Profile', description: 'Employee age in years (excluded from decision rules and individual judgements).' },
  { column: 'Tenure_Years', category: 'Job & Compensation', description: 'Total completed length of service with the organisation in years.' },
  { column: 'Annual_CTC_Lakh', category: 'Job & Compensation', description: 'Annual total cost-to-company compensation in INR Lakhs.' },
  { column: 'Work_Mode', category: 'Job & Compensation', description: 'Primary working arrangement (Office, Hybrid, Remote).' },
  { column: 'Commute_Minutes', category: 'Job & Compensation', description: 'Estimated one-way commute duration in minutes (0 for Remote).' },
  { column: 'Overtime', category: 'Job & Compensation', description: 'Whether the employee regularly works overtime hours (Yes / No).' },
  { column: 'Job_Satisfaction', category: 'Experience', description: 'Self-reported job satisfaction rating on a 1 (Low) to 5 (High) scale.' },
  { column: 'Work_Life_Balance', category: 'Experience', description: 'Self-reported work-life balance score on a 1 (Low) to 5 (High) scale.' },
  { column: 'Manager_Rating', category: 'Experience', description: 'Employee feedback rating of direct manager effectiveness (1 to 5).' },
  { column: 'Performance_Rating', category: 'Experience', description: 'Annual performance evaluation score (1 to 5; 4–5 = high performers).' },
  { column: 'Years_Since_Promotion', category: 'Experience', description: 'Years elapsed since the employee’s last promotion or band change.' },
  { column: 'Training_Hours', category: 'Experience', description: 'Completed learning and development hours over the review cycle.' },
  { column: 'Attrition', category: 'Exit Information', description: 'Exit status indicator: Yes (left organisation) or No (retained).' },
  { column: 'Exit_Date', category: 'Exit Information', description: 'Recorded separation date for leavers; blank for retained employees.' },
  { column: 'Exit_Type', category: 'Exit Information', description: 'Separation classification (Voluntary or Involuntary); blank for retained employees.' },
  { column: 'Exit_Reason', category: 'Exit Information', description: 'Primary recorded reason for separation; blank for retained employees.' },
];

const REQUIRED_COLUMNS = [
  'Employee_ID',
  'Department',
  'Job_Level',
  'Location',
  'Tenure_Years',
  'Annual_CTC_Lakh',
  'Overtime',
  'Job_Satisfaction',
  'Manager_Rating',
  'Performance_Rating',
  'Years_Since_Promotion',
  'Attrition',
] as const;

const COLUMN_ALIASES: Record<string, keyof EmployeeRecord> = {
  employee_id: 'Employee_ID',
  emp_id: 'Employee_ID',
  department: 'Department',
  dept: 'Department',
  job_level: 'Job_Level',
  level: 'Job_Level',
  location: 'Location',
  city: 'Location',
  gender: 'Gender',
  age: 'Age',
  tenure_years: 'Tenure_Years',
  tenure: 'Tenure_Years',
  annual_ctc_lakh: 'Annual_CTC_Lakh',
  ctc_lakh: 'Annual_CTC_Lakh',
  annual_ctc: 'Annual_CTC_Lakh',
  work_mode: 'Work_Mode',
  commute_minutes: 'Commute_Minutes',
  overtime: 'Overtime',
  job_satisfaction: 'Job_Satisfaction',
  work_life_balance: 'Work_Life_Balance',
  manager_rating: 'Manager_Rating',
  performance_rating: 'Performance_Rating',
  years_since_promotion: 'Years_Since_Promotion',
  training_hours: 'Training_Hours',
  attrition: 'Attrition',
  exit_date: 'Exit_Date',
  exit_type: 'Exit_Type',
  exit_reason: 'Exit_Reason',
};

function normalizeHeader(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function parseStrictNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  const str = String(value ?? '').trim().replace(/,/g, '');
  if (!str) return null;
  const parsed = Number(str);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseStrictYesNo(value: unknown): 'Yes' | 'No' | null {
  const s = String(value ?? '').trim().toLowerCase();
  if (s === 'yes' || s === 'y' || s === 'true' || s === '1') return 'Yes';
  if (s === 'no' || s === 'n' || s === 'false' || s === '0') return 'No';
  return null;
}

function normalizeExitType(value: unknown, attrition: 'Yes' | 'No'): 'Voluntary' | 'Involuntary' | '' {
  if (attrition === 'No') return '';
  const s = String(value ?? '').trim().toLowerCase();
  if (s.includes('involuntary')) return 'Involuntary';
  if (s.includes('voluntary')) return 'Voluntary';
  return '';
}

function formatExcelDate(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'number' && Number.isFinite(value) && value > 20000 && value < 70000) {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) {
      const m = String(parsed.m).padStart(2, '0');
      const d = String(parsed.d).padStart(2, '0');
      return `${parsed.y}-${m}-${d}`;
    }
  }
  return String(value).trim();
}

export interface ParsedDatasetResult {
  records: EmployeeRecord[];
  sheetName: string;
  dictionary: DataDictionaryEntry[];
}

export function validateAndNormalizeRows(
  rawRows: Record<string, unknown>[],
  sheetName: string,
  dictionary: DataDictionaryEntry[] = DEFAULT_DATA_DICTIONARY
): ParsedDatasetResult {
  if (!rawRows || rawRows.length === 0) {
    throw new Error('The uploaded file contains zero employee rows. Please upload a valid Employee_Data sheet or CSV.');
  }

  const firstRowKeys = Object.keys(rawRows[0] || {});
  const headerMap = new Map<string, keyof EmployeeRecord>();

  for (const rawKey of firstRowKeys) {
    const norm = normalizeHeader(rawKey);
    const matched = COLUMN_ALIASES[norm];
    if (matched) {
      headerMap.set(rawKey, matched);
    }
  }

  const mappedTargets = new Set(headerMap.values());
  const missingRequired = REQUIRED_COLUMNS.filter((req) => !mappedTargets.has(req));

  if (missingRequired.length > 0) {
    throw new Error(
      `Missing required column${missingRequired.length > 1 ? 's' : ''}: ${missingRequired.join(', ')}. ` +
        'Ensure the file includes standard HR Attrition columns (Employee_ID, Department, Job_Level, Location, Tenure_Years, Annual_CTC_Lakh, Overtime, Job_Satisfaction, Manager_Rating, Performance_Rating, Years_Since_Promotion, Attrition).'
    );
  }

  const records: EmployeeRecord[] = [];
  const seenEmployeeIds = new Map<string, number>();
  const duplicateIds: string[] = [];
  const rowErrors: string[] = [];

  for (let i = 0; i < rawRows.length; i++) {
    const rowNum = i + 2; // 1-indexed spreadsheet row accounting for header
    const row = rawRows[i];
    const normalized: Record<string, unknown> = {};
    for (const [rawKey, targetKey] of headerMap.entries()) {
      normalized[targetKey] = row[rawKey];
    }

    const allEmpty = Object.values(normalized).every((v) => String(v ?? '').trim() === '');
    if (allEmpty) {
      continue;
    }

    const empId = String(normalized.Employee_ID ?? '').trim();
    const dept = String(normalized.Department ?? '').trim();
    const jobLevel = String(normalized.Job_Level ?? '').trim();
    const location = String(normalized.Location ?? '').trim();

    if (!empId) {
      rowErrors.push(`Row ${rowNum}: missing Employee_ID.`);
      continue;
    }

    const prevRow = seenEmployeeIds.get(empId);
    if (prevRow !== undefined) {
      duplicateIds.push(`${empId} (rows ${prevRow} & ${rowNum})`);
      continue;
    }
    seenEmployeeIds.set(empId, rowNum);

    if (!dept || !jobLevel || !location) {
      rowErrors.push(`Row ${rowNum} (${empId}): missing Department, Job_Level, or Location.`);
      continue;
    }

    const attrition = parseStrictYesNo(normalized.Attrition);
    if (!attrition) {
      rowErrors.push(
        `Row ${rowNum} (${empId}): invalid Attrition value "${String(normalized.Attrition ?? '')}" (expected Yes or No).`
      );
      continue;
    }

    const overtime = parseStrictYesNo(normalized.Overtime);
    if (!overtime) {
      rowErrors.push(
        `Row ${rowNum} (${empId}): invalid Overtime value "${String(normalized.Overtime ?? '')}" (expected Yes or No).`
      );
      continue;
    }

    const tenure = parseStrictNumber(normalized.Tenure_Years);
    const ctc = parseStrictNumber(normalized.Annual_CTC_Lakh);
    const jobSat = parseStrictNumber(normalized.Job_Satisfaction);
    const mgrRating = parseStrictNumber(normalized.Manager_Rating);
    const perfRating = parseStrictNumber(normalized.Performance_Rating);
    const promoYears = parseStrictNumber(normalized.Years_Since_Promotion);

    if (
      tenure === null ||
      tenure < 0 ||
      ctc === null ||
      ctc < 0 ||
      promoYears === null ||
      promoYears < 0
    ) {
      rowErrors.push(
        `Row ${rowNum} (${empId}): Tenure_Years, Annual_CTC_Lakh, and Years_Since_Promotion must be valid non-negative numbers.`
      );
      continue;
    }

    if (
      jobSat === null ||
      jobSat < 1 ||
      jobSat > 5 ||
      mgrRating === null ||
      mgrRating < 1 ||
      mgrRating > 5 ||
      perfRating === null ||
      perfRating < 1 ||
      perfRating > 5
    ) {
      rowErrors.push(
        `Row ${rowNum} (${empId}): Job_Satisfaction, Manager_Rating, and Performance_Rating must be numeric scores between 1 and 5.`
      );
      continue;
    }

    const optionalAge = parseStrictNumber(normalized.Age);
    const optionalCommute = parseStrictNumber(normalized.Commute_Minutes);
    const optionalWlb = parseStrictNumber(normalized.Work_Life_Balance);
    const optionalTraining = parseStrictNumber(normalized.Training_Hours);

    const exitType = normalizeExitType(normalized.Exit_Type, attrition);
    const exitDate = attrition === 'Yes' ? formatExcelDate(normalized.Exit_Date) : '';
    const rawExitReason = attrition === 'Yes' ? String(normalized.Exit_Reason ?? '').trim() : '';
    const exitReason = attrition === 'Yes' ? rawExitReason || 'Unspecified' : '';

    records.push({
      Employee_ID: empId,
      Department: dept,
      Job_Level: jobLevel,
      Location: location,
      Gender: String(normalized.Gender ?? '').trim() || 'Unspecified',
      Age: optionalAge !== null && optionalAge >= 0 ? optionalAge : 0,
      Tenure_Years: tenure,
      Annual_CTC_Lakh: ctc,
      Work_Mode: String(normalized.Work_Mode ?? '').trim() || 'Unspecified',
      Commute_Minutes: optionalCommute !== null && optionalCommute >= 0 ? optionalCommute : 0,
      Overtime: overtime,
      Job_Satisfaction: Math.round(jobSat),
      Work_Life_Balance:
        optionalWlb !== null ? Math.min(5, Math.max(1, Math.round(optionalWlb))) : 0,
      Manager_Rating: Math.round(mgrRating),
      Performance_Rating: Math.round(perfRating),
      Years_Since_Promotion: promoYears,
      Training_Hours: optionalTraining !== null && optionalTraining >= 0 ? optionalTraining : 0,
      Attrition: attrition,
      Exit_Date: exitDate,
      Exit_Type: exitType,
      Exit_Reason: exitReason,
    });
  }

  if (duplicateIds.length > 0) {
    const sample = duplicateIds.slice(0, 3).join('; ');
    throw new Error(
      `Duplicate Employee_ID records detected (${duplicateIds.length} duplicate${duplicateIds.length > 1 ? 's' : ''}: ${sample}). Each row must have a unique Employee_ID without duplicate entries.`
    );
  }

  if (rowErrors.length > 0) {
    const sample = rowErrors.slice(0, 3).join(' ');
    throw new Error(
      `Found ${rowErrors.length} invalid or incomplete row${rowErrors.length > 1 ? 's' : ''} (no replacement values were fabricated). ${sample}`
    );
  }

  if (records.length === 0) {
    throw new Error('No valid employee records could be parsed from the uploaded file.');
  }

  return {
    records,
    sheetName,
    dictionary,
  };
}

export function parseCsvString(csvText: string, sheetName = DEFAULT_SHEET_NAME): ParsedDatasetResult {
  const wb = XLSX.read(csvText, { type: 'string' });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Could not detect any worksheet or CSV rows in the file.');
  }
  const sheet = wb.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  return validateAndNormalizeRows(rawRows, sheetName);
}

export function parseUploadedFileBuffer(buffer: ArrayBuffer, fileName: string): ParsedDatasetResult {
  const lowerName = fileName.toLowerCase();
  const isCsv = lowerName.endsWith('.csv');

  const wb = isCsv
    ? XLSX.read(new TextDecoder('utf-8').decode(buffer), { type: 'string' })
    : XLSX.read(buffer, { type: 'array' });

  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    throw new Error('The uploaded workbook contains no readable sheets.');
  }

  // Prefer "Employee_Data" sheet when present (as in HR_Attrition_Dataset.xlsx)
  const preferredSheet =
    wb.SheetNames.find((name) => normalizeHeader(name) === 'employee_data') ||
    wb.SheetNames.find((name) => !['data_dictionary', 'notes'].includes(normalizeHeader(name))) ||
    wb.SheetNames[0];

  const sheet = wb.Sheets[preferredSheet];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  // Parse Data_Dictionary if present
  let dictionary = DEFAULT_DATA_DICTIONARY;
  const dictSheetName = wb.SheetNames.find((name) => normalizeHeader(name) === 'data_dictionary');
  if (dictSheetName && wb.Sheets[dictSheetName]) {
    const dictRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[dictSheetName], { defval: '' });
    const parsedDict: DataDictionaryEntry[] = [];
    for (const row of dictRows) {
      const entries = Object.entries(row);
      const colName = String(
        row.Variable || row.Column || row.Field || row.Column_Name || entries[0]?.[1] || ''
      ).trim();
      const desc = String(
        row.Description || row.Definition || row.Meaning || entries[entries.length - 1]?.[1] || ''
      ).trim();
      const cat = String(row.Category || row.Group || 'Dataset Variable').trim();
      if (colName && desc && colName !== desc) {
        parsedDict.push({ column: colName, category: cat, description: desc });
      }
    }
    if (parsedDict.length >= 5) {
      dictionary = parsedDict;
    }
  }

  return validateAndNormalizeRows(rawRows, preferredSheet, dictionary);
}
