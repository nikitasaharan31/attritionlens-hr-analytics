import { useCallback, useEffect, useMemo, useState } from 'react';
import { AttritionDriversSection } from './components/AttritionDriversSection';
import { DataDictionaryModal } from './components/DataDictionaryModal';
import { ExportAndMethodologySection } from './components/ExportAndMethodologySection';
import { FilterPanel } from './components/FilterPanel';
import { HighPerformerSection } from './components/HighPerformerSection';
import { KpiStrip } from './components/KpiStrip';
import { SidebarNav } from './components/SidebarNav';
import { SectionNavBar } from './components/SectionNavBar';
import { StorytellingSection } from './components/StorytellingSection';
import { WhoIsLeavingSection } from './components/WhoIsLeavingSection';
import { WorkspaceBar } from './components/WorkspaceBar';
import { DataDictionaryEntry, DatasetMeta, EmployeeRecord, FilterState } from './types/hr';
import { applyFilters, computeAnalytics, INITIAL_FILTERS } from './utils/analyticsEngine';
import {
  DEFAULT_DATA_DICTIONARY,
  DEFAULT_DATASET_NAME,
  DEFAULT_DATASET_URL,
  DEFAULT_SHEET_NAME,
  parseCsvString,
  parseUploadedFileBuffer,
} from './utils/dataParser';
import { exportFilteredCsv, exportFilteredExcel, exportStoryPdf } from './utils/exportUtils';

function formatLoadedTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [records, setRecords] = useState<EmployeeRecord[]>([]);
  const [dictionary, setDictionary] = useState<DataDictionaryEntry[]>(DEFAULT_DATA_DICTIONARY);
  const [datasetMeta, setDatasetMeta] = useState<DatasetMeta>({
    name: DEFAULT_DATASET_NAME,
    sheetName: DEFAULT_SHEET_NAME,
    recordCount: 0,
    loadedAt: 'Loading…',
    isDefault: true,
    sourceType: 'Built-in Synthetic Dataset',
  });
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dictOpen, setDictOpen] = useState<boolean>(false);

  const loadDefaultDataset = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setUploadError(null);
    try {
      const response = await fetch(DEFAULT_DATASET_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch built-in dataset (HTTP ${response.status}).`);
      }
      const csvText = await response.text();
      const parsed = parseCsvString(csvText, DEFAULT_SHEET_NAME);
      setRecords(parsed.records);
      setDictionary(parsed.dictionary);
      setDatasetMeta({
        name: DEFAULT_DATASET_NAME,
        sheetName: parsed.sheetName,
        recordCount: parsed.records.length,
        loadedAt: formatLoadedTime(),
        isDefault: true,
        sourceType: 'Built-in Synthetic Dataset',
      });
      setFilters(INITIAL_FILTERS);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load the built-in HR Attrition dataset.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDefaultDataset();
  }, [loadDefaultDataset]);

  const handleUploadFile = async (file: File) => {
    setUploadError(null);
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.xls') && !lower.endsWith('.csv')) {
      setUploadError(
        `Unsupported file format "${file.name}". Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.`
      );
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseUploadedFileBuffer(buffer, file.name);
      setRecords(parsed.records);
      setDictionary(parsed.dictionary);
      setDatasetMeta({
        name: file.name,
        sheetName: parsed.sheetName,
        recordCount: parsed.records.length,
        loadedAt: formatLoadedTime(),
        isDefault: false,
        sourceType: 'Uploaded File',
      });
      setFilters(INITIAL_FILTERS);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Could not read the uploaded file. Please verify the file structure and columns.'
      );
    }
  };

  const availableDepartments = useMemo(
    () => Array.from(new Set(records.map((r) => r.Department))).sort((a, b) => a.localeCompare(b)),
    [records]
  );

  const availableJobLevels = useMemo(
    () =>
      Array.from(new Set(records.map((r) => r.Job_Level))).sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      ),
    [records]
  );

  const availableLocations = useMemo(
    () => Array.from(new Set(records.map((r) => r.Location))).sort((a, b) => a.localeCompare(b)),
    [records]
  );

  const filteredRecords = useMemo(() => applyFilters(records, filters), [records, filters]);

  const analytics = useMemo(() => computeAnalytics(filteredRecords, filters), [filteredRecords, filters]);

  const handleExportCsv = () => exportFilteredCsv(filteredRecords, datasetMeta, filters);
  const handleExportExcel = () => exportFilteredExcel(filteredRecords, analytics, datasetMeta, filters);
  const handleExportPdf = () => {
    void exportStoryPdf(analytics, datasetMeta, filters);
  };

  return (
    <div className="min-h-screen atmosphere-shell text-[#292821] flex flex-col lg:flex-row relative overflow-x-clip">
      {/* Subtle static ambient light ribbons in outer midnight-navy frame */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-35"
      >
        <path
          d="M-120 740C180 620 420 790 740 610C1060 430 1240 520 1560 320"
          stroke="url(#shellRibbonA)"
          strokeWidth="1.5"
        />
        <path
          d="M-80 240C240 360 460 120 820 220C1140 310 1300 120 1540 80"
          stroke="url(#shellRibbonB)"
          strokeWidth="1.2"
        />
        <defs>
          <linearGradient id="shellRibbonA" x1="0" y1="740" x2="1440" y2="320" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0F766E" stopOpacity="0" />
            <stop offset="0.45" stopColor="#14B8A6" stopOpacity="0.35" />
            <stop offset="0.85" stopColor="#3B82F6" stopOpacity="0.22" />
            <stop offset="1" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="shellRibbonB" x1="0" y1="240" x2="1440" y2="80" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2563EB" stopOpacity="0" />
            <stop offset="0.5" stopColor="#38BDF8" stopOpacity="0.28" />
            <stop offset="1" stopColor="#14B8A6" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <SidebarNav
        datasetMeta={datasetMeta}
        filteredCount={filteredRecords.length}
        onExportPdf={handleExportPdf}
        onOpenDictionary={() => setDictOpen(true)}
        disabled={loading || filteredRecords.length === 0}
      />

      {/* Main Executive Intelligence Workspace: Approved Dark Hero Transitioning into Warm Ivory & Champagne */}
      <div className="relative flex-1 min-w-0 flex flex-col lg:my-3 lg:mr-3 bg-[#F8F5EF] lg:rounded-2xl border-t lg:border border-white/15 shadow-[0_24px_60px_rgba(3,10,24,0.45)] overflow-x-clip">
        {/* Opening Dark Atmosphere Zone (Approved Hero Preserved) + Smooth Transition to Warm Ivory */}
        <div className="bg-gradient-to-b from-[#081529] via-[#132438]/40 to-[#F8F5EF] pt-6 sm:pt-7 pb-6">
          <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
            <WorkspaceBar
              datasetMeta={datasetMeta}
              filteredCount={filteredRecords.length}
              uploadError={uploadError}
              onDismissError={() => setUploadError(null)}
              onUploadFile={handleUploadFile}
              onResetDefault={loadDefaultDataset}
              onExportCsv={handleExportCsv}
              onOpenDictionary={() => setDictOpen(true)}
            />
          </div>
        </div>

        <SectionNavBar />

        <main className="flex-1 flex flex-col">
          {loading ? (
            <div className="ivory-surface py-8">
              <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-6" aria-busy="true" aria-label="Loading attrition analytics">
                <div className="h-28 bg-[#FFFCF7] border border-[#E4D9C9] rounded-xl animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-[#FFFCF7] border border-[#E4D9C9] rounded-xl animate-pulse" />
                  ))}
                </div>
                <div className="h-80 bg-[#FFFCF7] border border-[#E4D9C9] rounded-xl animate-pulse" />
              </div>
            </div>
          ) : loadError ? (
            <div className="ivory-surface py-10 flex-1">
              <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-[#FFFCF7] border border-[#E6C5BE] rounded-xl p-8 text-center space-y-3 shadow-[0_6px_22px_rgba(41,40,33,0.06)]">
                  <h2 className="font-display text-lg font-bold text-[#A94438]">
                    Unable to Load Default Dataset
                  </h2>
                  <p className="text-[14px] text-[#6A6156] max-w-xl mx-auto">{loadError}</p>
                  <button
                    type="button"
                    onClick={loadDefaultDataset}
                    className="px-4 py-2 text-[13px] font-semibold text-[#FFFCF7] bg-[#0B182C] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer"
                  >
                    Retry Loading Dataset
                  </button>
                </div>
              </div>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="ivory-surface py-8 flex-1">
              <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <FilterPanel
                  filters={filters}
                  availableDepartments={availableDepartments}
                  availableJobLevels={availableJobLevels}
                  availableLocations={availableLocations}
                  onChange={setFilters}
                  onClearAll={() => setFilters(INITIAL_FILTERS)}
                />

                <div className="bg-[#FFFCF7] border border-[#E4D9C9] rounded-xl p-10 text-center space-y-3 shadow-[0_6px_22px_rgba(41,40,33,0.06)]">
                  <h2 className="font-display text-lg font-bold text-[#292821]">
                    No Matching Employee Records
                  </h2>
                  <p className="text-[14px] text-[#6A6156] max-w-lg mx-auto">
                    The active filter combination (for example, combining Retained status with an Exit Type filter) matches zero rows. Reset your filters to restore the full executive analysis.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                    className="px-4 py-2 text-[13px] font-semibold text-[#FFFCF7] bg-[#0B182C] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Band 1: Warm Ivory (#F8F5EF) — Cohort Filters, Executive KPIs & Who Is Leaving */}
              <div className="ivory-surface py-8 sm:py-10">
                <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
                  <FilterPanel
                    filters={filters}
                    availableDepartments={availableDepartments}
                    availableJobLevels={availableJobLevels}
                    availableLocations={availableLocations}
                    onChange={setFilters}
                    onClearAll={() => setFilters(INITIAL_FILTERS)}
                  />
                  <KpiStrip analytics={analytics} />
                  <WhoIsLeavingSection analytics={analytics} />
                </div>
              </div>

              {/* Band 2: Champagne Beige (#EFE7DA) — Six Associated Attrition Factors */}
              <div className="champagne-surface border-y border-[#E4D9C9] py-10 sm:py-14">
                <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
                  <AttritionDriversSection analytics={analytics} />
                </div>
              </div>

              {/* Band 3: Warm Ivory (#F8F5EF) — High-Performer Retention Insights */}
              <div className="ivory-surface py-10 sm:py-14">
                <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
                  <HighPerformerSection analytics={analytics} />
                </div>
              </div>

              {/* Band 4: Champagne Beige (#EFE7DA) — Executive Story & Action Recommendations */}
              <div className="champagne-surface border-y border-[#E4D9C9] py-10 sm:py-14">
                <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
                  <StorytellingSection analytics={analytics} />
                </div>
              </div>

              {/* Band 5: Warm Ivory (#F8F5EF) — Decision Outputs & Methodology Standards */}
              <div className="ivory-surface py-10 sm:py-12 flex-1">
                <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
                  <ExportAndMethodologySection
                    analytics={analytics}
                    datasetMeta={datasetMeta}
                    filters={filters}
                    onExportCsv={handleExportCsv}
                    onExportPdf={handleExportPdf}
                    onExportExcel={handleExportExcel}
                  />
                </div>
              </div>
            </>
          )}
        </main>

        <footer className="bg-[#F8F5EF] border-t border-[#E4D9C9] py-5 lg:rounded-b-2xl">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-[#82796D]">
            <p className="font-medium text-[#292821]">AttritionLens · HR Attrition Story Desk</p>
            <p>Context → Insight → Action · {datasetMeta.sourceType}</p>
          </div>
        </footer>
      </div>

      <DataDictionaryModal
        open={dictOpen}
        onClose={() => setDictOpen(false)}
        entries={dictionary}
        datasetName={datasetMeta.name}
      />
    </div>
  );
}
