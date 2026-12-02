import { ChevronDown, RotateCcw, SlidersHorizontal, Star, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FilterState } from '../types/hr';

interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  allLabel?: string;
}

function MultiSelectDropdown({
  label,
  options,
  selected,
  onChange,
  allLabel = 'All',
}: MultiSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const toggleOption = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter((item) => item !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  const displayText =
    selected.length === 0
      ? `${allLabel} (${options.length})`
      : selected.length === 1
        ? selected[0]
        : `${selected.length} selected`;

  return (
    <div ref={containerRef} className="relative">
      <span className="block text-[12px] font-medium text-[#82796D] mb-1.5">{label}</span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`w-full h-10 flex items-center justify-between gap-2 px-3 text-[13px] rounded-lg border text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#315C55] ${
          selected.length > 0
            ? 'bg-[#F4ECE0] border-[#B39460] text-[#292821] font-semibold'
            : 'bg-[#FFFCF7] border-[#E4D9C9] text-[#292821] hover:border-[#B39460]/70 hover:bg-[#FAF6EE]'
        }`}
      >
        <span className="truncate">{displayText}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#82796D] transition-transform duration-150 ${open ? 'rotate-180 text-[#315C55]' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-[#FFFCF7] border border-[#E4D9C9] rounded-xl shadow-[0_12px_30px_rgba(41,40,33,0.14)] py-1.5 max-h-64 overflow-y-auto min-w-[210px]">
          <button
            type="button"
            onClick={() => onChange([])}
            className="w-full px-3.5 py-2 text-[13px] text-left flex items-center justify-between hover:bg-[#F5EFE4] text-[#292821] font-medium border-b border-[#E4D9C9]/70 cursor-pointer"
          >
            <span>All {label}</span>
            {selected.length === 0 && (
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#315C55]">
                Active
              </span>
            )}
          </button>
          {options.map((opt) => {
            const checked = selected.includes(opt);
            return (
              <label
                key={opt}
                className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#292821] hover:bg-[#F5EFE4] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleOption(opt)}
                  className="w-4 h-4 rounded border-[#D8CBB8] accent-[#315C55] focus:ring-[#315C55]"
                />
                <span className={`truncate ${checked ? 'font-semibold text-[#292821]' : ''}`}>{opt}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface FilterPanelProps {
  filters: FilterState;
  availableDepartments: string[];
  availableJobLevels: string[];
  availableLocations: string[];
  onChange: (next: FilterState) => void;
  onClearAll: () => void;
}

export function FilterPanel({
  filters,
  availableDepartments,
  availableJobLevels,
  availableLocations,
  onChange,
  onClearAll,
}: FilterPanelProps) {
  const activeCount =
    (filters.departments.length > 0 ? 1 : 0) +
    (filters.jobLevels.length > 0 ? 1 : 0) +
    (filters.locations.length > 0 ? 1 : 0) +
    (filters.attritionStatus !== 'All' ? 1 : 0) +
    (filters.exitType !== 'All' ? 1 : 0) +
    (filters.performanceRatings.length > 0 ? 1 : 0) +
    (filters.overtime !== 'All' ? 1 : 0);

  const isHighPerfOnly =
    filters.performanceRatings.length === 2 &&
    filters.performanceRatings.includes(4) &&
    filters.performanceRatings.includes(5);

  const ratingStrings = ['1', '2', '3', '4', '5'];

  const activeTags: { label: string; clear: () => void }[] = [];
  if (filters.departments.length > 0) {
    activeTags.push({
      label: `Dept: ${filters.departments.join(', ')}`,
      clear: () => onChange({ ...filters, departments: [] }),
    });
  }
  if (filters.jobLevels.length > 0) {
    activeTags.push({
      label: `Level: ${filters.jobLevels.join(', ')}`,
      clear: () => onChange({ ...filters, jobLevels: [] }),
    });
  }
  if (filters.locations.length > 0) {
    activeTags.push({
      label: `Location: ${filters.locations.join(', ')}`,
      clear: () => onChange({ ...filters, locations: [] }),
    });
  }
  if (filters.attritionStatus !== 'All') {
    activeTags.push({
      label: `Attrition: ${filters.attritionStatus}`,
      clear: () => onChange({ ...filters, attritionStatus: 'All' }),
    });
  }
  if (filters.exitType !== 'All') {
    activeTags.push({
      label: `Exit Type: ${filters.exitType}`,
      clear: () => onChange({ ...filters, exitType: 'All' }),
    });
  }
  if (filters.performanceRatings.length > 0) {
    activeTags.push({
      label: `Perf Rating: ${[...filters.performanceRatings].sort().join(', ')}`,
      clear: () => onChange({ ...filters, performanceRatings: [] }),
    });
  }
  if (filters.overtime !== 'All') {
    activeTags.push({
      label: `Overtime: ${filters.overtime}`,
      clear: () => onChange({ ...filters, overtime: 'All' }),
    });
  }

  return (
    <section
      aria-label="Analytical filters"
      className="bg-[#FFFCF7] border border-[#E4D9C9] rounded-xl p-5 sm:p-6 shadow-[0_6px_22px_rgba(41,40,33,0.05)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4D9C9]/70">
        <div className="flex flex-wrap items-center gap-2.5">
          <SlidersHorizontal className="w-4 h-4 text-[#B39460]" aria-hidden="true" />
          <h2 className="font-display text-[16px] font-semibold text-[#292821]">
            Cohort Filters
          </h2>
          <span className="text-[13px] text-[#82796D]">
            ·{' '}
            {activeCount === 0
              ? 'All 7 workforce dimensions unfiltered'
              : `${activeCount} filter dimension${activeCount > 1 ? 's' : ''} active`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                performanceRatings: isHighPerfOnly ? [] : [4, 5],
              })
            }
            aria-pressed={isHighPerfOnly}
            className={`inline-flex items-center gap-1.5 h-9 px-3.5 text-[12.5px] font-semibold rounded-lg border transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315C55] ${
              isHighPerfOnly
                ? 'bg-[#315C55] text-[#FFFCF7] border-[#315C55] shadow-2xs'
                : 'bg-[#F4ECE0] text-[#292821] border-[#DECFAF] hover:bg-[#EAE0CE]'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${isHighPerfOnly ? 'text-[#E6CF9E] fill-[#E6CF9E]' : 'text-[#B39460]'}`}
              aria-hidden="true"
            />
            <span>High Performers (4–5)</span>
          </button>

          <button
            type="button"
            onClick={onClearAll}
            disabled={activeCount === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-[12.5px] font-semibold text-[#292821] bg-[#FFFCF7] border border-[#E4D9C9] rounded-lg hover:bg-[#EFE7DA]/70 hover:border-[#B39460] disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315C55]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#82796D]" aria-hidden="true" />
            <span>Clear All Filters</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 min-[1400px]:grid-cols-7 gap-3.5 pt-4">
        <MultiSelectDropdown
          label="Department"
          options={availableDepartments}
          selected={filters.departments}
          onChange={(departments) => onChange({ ...filters, departments })}
        />

        <MultiSelectDropdown
          label="Job Level"
          options={availableJobLevels}
          selected={filters.jobLevels}
          onChange={(jobLevels) => onChange({ ...filters, jobLevels })}
        />

        <MultiSelectDropdown
          label="Location"
          options={availableLocations}
          selected={filters.locations}
          onChange={(locations) => onChange({ ...filters, locations })}
        />

        <div>
          <label htmlFor="filter-attrition" className="block text-[12px] font-medium text-[#82796D] mb-1.5">
            Attrition Status
          </label>
          <div className="relative">
            <select
              id="filter-attrition"
              value={filters.attritionStatus}
              onChange={(e) =>
                onChange({
                  ...filters,
                  attritionStatus: e.target.value as FilterState['attritionStatus'],
                })
              }
              className={`w-full h-10 appearance-none pl-3 pr-8 text-[13px] rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#315C55] ${
                filters.attritionStatus !== 'All'
                  ? 'bg-[#F4ECE0] border-[#B39460] text-[#292821] font-semibold'
                  : 'bg-[#FFFCF7] border-[#E4D9C9] text-[#292821] hover:border-[#B39460]/70'
              }`}
            >
              <option value="All">All Statuses</option>
              <option value="Yes">Attrition = Yes (Exited)</option>
              <option value="No">Attrition = No (Retained)</option>
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#82796D] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-exit-type" className="block text-[12px] font-medium text-[#82796D] mb-1.5">
            Exit Type
          </label>
          <div className="relative">
            <select
              id="filter-exit-type"
              value={filters.exitType}
              onChange={(e) =>
                onChange({
                  ...filters,
                  exitType: e.target.value as FilterState['exitType'],
                })
              }
              className={`w-full h-10 appearance-none pl-3 pr-8 text-[13px] rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#315C55] ${
                filters.exitType !== 'All'
                  ? 'bg-[#F4ECE0] border-[#B39460] text-[#292821] font-semibold'
                  : 'bg-[#FFFCF7] border-[#E4D9C9] text-[#292821] hover:border-[#B39460]/70'
              }`}
            >
              <option value="All">All Exit Types</option>
              <option value="Voluntary">Voluntary Exits Only</option>
              <option value="Involuntary">Involuntary Exits Only</option>
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#82796D] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>

        <MultiSelectDropdown
          label="Performance Rating"
          options={ratingStrings}
          selected={filters.performanceRatings.map(String)}
          onChange={(vals) =>
            onChange({
              ...filters,
              performanceRatings: vals.map(Number).sort((a, b) => a - b),
            })
          }
        />

        <div>
          <label htmlFor="filter-overtime" className="block text-[12px] font-medium text-[#82796D] mb-1.5">
            Overtime Status
          </label>
          <div className="relative">
            <select
              id="filter-overtime"
              value={filters.overtime}
              onChange={(e) =>
                onChange({
                  ...filters,
                  overtime: e.target.value as FilterState['overtime'],
                })
              }
              className={`w-full h-10 appearance-none pl-3 pr-8 text-[13px] rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#315C55] ${
                filters.overtime !== 'All'
                  ? 'bg-[#F4ECE0] border-[#B39460] text-[#292821] font-semibold'
                  : 'bg-[#FFFCF7] border-[#E4D9C9] text-[#292821] hover:border-[#B39460]/70'
              }`}
            >
              <option value="All">All Overtime Status</option>
              <option value="Yes">Overtime: Yes</option>
              <option value="No">Overtime: No</option>
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#82796D] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {activeTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3.5 border-t border-[#E4D9C9]/70">
          <span className="text-[12px] font-medium text-[#82796D] mr-1">Active selection:</span>
          {activeTags.map((tag) => (
            <button
              key={tag.label}
              type="button"
              onClick={tag.clear}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-[#292821] bg-[#F4ECE0] border border-[#DFCEB3] hover:bg-[#EAE0CE] rounded-md transition-colors duration-150 cursor-pointer"
            >
              <span>{tag.label}</span>
              <X className="w-3.5 h-3.5 text-[#315C55]" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
