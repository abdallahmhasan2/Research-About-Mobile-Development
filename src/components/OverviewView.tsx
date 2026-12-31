import { useMemo, useState } from 'react';
import { ArrowUpDown, Search, Check, Plus, Download, X } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  COUNTRIES,
  formatUsdRange,
  getDemandLevel,
  getLanguageById,
} from '../data/marketData';
import { ActiveTab, AppCategory, CountryProfile, LanguageRecord } from '../types';
import { DemandChart } from './DemandChart';

interface OverviewViewProps {
  languages: LanguageRecord[];
  selectedCountryId: string;
  onSelectCountryId: (id: string) => void;
  selectedCategory: 'All' | AppCategory;
  onSelectCategory: (cat: 'All' | AppCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onInspect: (lang: LanguageRecord) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onExportCsv: () => void;
}

type SortKey = 'name' | 'demand' | 'salary' | 'learning';

export function OverviewView({
  languages,
  selectedCountryId,
  onSelectCountryId,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onInspect,
  compareIds,
  onToggleCompare,
  onNavigateTab,
  onExportCsv,
}: OverviewViewProps) {
  const [sortKey, setSortKey] = useState<SortKey>('demand');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const selectedCountry: CountryProfile | null = useMemo(
    () => (selectedCountryId === 'global' ? null : COUNTRIES.find((c) => c.id === selectedCountryId) ?? null),
    [selectedCountryId]
  );

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return languages.filter((lang) => {
      const catMatch =
        selectedCategory === 'All' || lang.categories.includes(selectedCategory);
      const queryMatch =
        !q ||
        lang.name.toLowerCase().includes(q) ||
        lang.primaryUse.toLowerCase().includes(q) ||
        lang.frameworks.some((f) => f.toLowerCase().includes(q)) ||
        lang.bestFor.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [languages, selectedCategory, searchQuery]);

  const sortedTable = useMemo(() => {
    return [...filteredLanguages].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortKey === 'demand') {
        const valA = selectedCountry ? a.byCountry[selectedCountry.id].demandIndex : a.globalDemandIndex;
        const valB = selectedCountry ? b.byCountry[selectedCountry.id].demandIndex : b.globalDemandIndex;
        cmp = valA - valB;
      } else if (sortKey === 'salary') {
        const midA = selectedCountry
          ? (a.byCountry[selectedCountry.id].salaryMinUsd + a.byCountry[selectedCountry.id].salaryMaxUsd) / 2
          : (a.globalSalaryUsdMin + a.globalSalaryUsdMax) / 2;
        const midB = selectedCountry
          ? (b.byCountry[selectedCountry.id].salaryMinUsd + b.byCountry[selectedCountry.id].salaryMaxUsd) / 2
          : (b.globalSalaryUsdMin + b.globalSalaryUsdMax) / 2;
        cmp = midA - midB;
      } else if (sortKey === 'learning') {
        cmp = a.learningSpeedScore - b.learningSpeedScore;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filteredLanguages, selectedCountry, sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  // Dynamic top pick summary for right-hand spotlight
  const topOverall = useMemo(() => {
    if (selectedCountry) {
      return getLanguageById(selectedCountry.topOverallPickId) ?? sortedTable[0];
    }
    return sortedTable[0] ?? languages[0];
  }, [selectedCountry, sortedTable, languages]);

  const topMobile = useMemo(() => {
    if (selectedCountry) {
      return getLanguageById(selectedCountry.topMobilePickId);
    }
    return getLanguageById('swift');
  }, [selectedCountry]);

  const topPayLang = useMemo(() => {
    return [...languages].sort((a, b) => {
      const maxA = selectedCountry ? a.byCountry[selectedCountry.id].salaryMaxUsd : a.globalSalaryUsdMax;
      const maxB = selectedCountry ? b.byCountry[selectedCountry.id].salaryMaxUsd : b.globalSalaryUsdMax;
      return maxB - maxA;
    })[0];
  }, [languages, selectedCountry]);

  return (
    <div className="space-y-8">
      {/* Editorial Hero Heading */}
      <section className="pt-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance max-w-3xl">
          App Languages & Global Job Demand
        </h1>
        <p className="text-base text-slate-600 mt-3 max-w-2xl leading-relaxed">
          Compare native mobile, cross-platform, web, and backend programming languages across 10 major hiring countries—including typical mid-level salaries, hiring volume, and where each stack pays best.
        </p>
      </section>

      {/* Clean 4-column hairline-divided summary strip */}
      <section
        aria-label="Market snapshot"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
      >
        <div className="py-5 pr-6">
          <div className="text-xs text-slate-500">Top Hiring Demand</div>
          <div className="text-xl font-semibold text-slate-900 mt-1 truncate">
            {topOverall?.shortName ?? 'TypeScript'}
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
            {selectedCountry
              ? `${topOverall?.byCountry[selectedCountry.id].demandIndex}/100 in ${selectedCountry.code}`
              : `${topOverall?.globalDemandIndex}/100 global avg`}
          </div>
        </div>

        <div className="py-5 lg:px-6 pl-4 lg:pl-6">
          <div className="text-xs text-slate-500">Top Mobile Pick</div>
          <div className="text-xl font-semibold text-slate-900 mt-1 truncate">
            {topMobile?.shortName ?? 'Swift'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5 truncate">
            {selectedCountry ? `Best choice in ${selectedCountry.name}` : 'Highest pay in US & Japan'}
          </div>
        </div>

        <div className="py-5 pr-6 lg:px-6">
          <div className="text-xs text-slate-500">Highest Salary Ceiling</div>
          <div className="text-xl font-semibold text-slate-900 mt-1 truncate">
            {topPayLang.shortName}
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
            {selectedCountry
              ? topPayLang.byCountry[selectedCountry.id].salaryLocalDisplay
              : formatUsdRange(topPayLang.globalSalaryUsdMin, topPayLang.globalSalaryUsdMax)}
          </div>
        </div>

        <div className="py-5 pl-4 lg:pl-6">
          <div className="text-xs text-slate-500">Markets Covered</div>
          <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {languages.length} × {COUNTRIES.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Languages across countries
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section
        aria-label="Filter languages and countries"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          {/* Country dropdown */}
          <label className="inline-flex items-center gap-2 text-sm text-slate-600">
            <span className="whitespace-nowrap">Market:</span>
            <select
              value={selectedCountryId}
              onChange={(e) => onSelectCountryId(e.target.value)}
              className="h-9 px-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
            >
              <option value="global">All Global (10 Markets)</option>
              {COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.currency})
                </option>
              ))}
            </select>
          </label>

          {/* Category segmented control */}
          <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-md overflow-x-auto max-w-full">
            {CATEGORY_OPTIONS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live search */}
        <div className="relative w-full lg:w-64">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search language or framework..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-300 rounded-md placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[28px] min-w-[28px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </section>

      {/* Main Chart + Country Verdict Split */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2">
          <DemandChart
            languages={filteredLanguages}
            selectedCountry={selectedCountry}
            onInspect={onInspect}
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-blue-700">
              {selectedCountry ? `${selectedCountry.name} Hiring Brief` : 'Global Career Brief'}
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mt-1.5 leading-snug">
              {selectedCountry
                ? selectedCountry.verdictTitle
                : 'Pick based on target market & platform goal'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">
              {selectedCountry
                ? selectedCountry.verdictBody
                : 'TypeScript and Python deliver the broadest job openings worldwide. For mobile apps, Swift pays best in iOS-heavy markets (US, Japan), while Kotlin and Flutter dominate high-growth Android regions (Germany, India, UAE, Brazil).'}
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-700 border-t border-slate-100 pt-4">
              {selectedCountry ? (
                selectedCountry.marketHighlights.map((h) => (
                  <li key={h} className="leading-snug flex gap-2">
                    <span className="text-blue-700 font-semibold shrink-0">·</span>
                    <span>{h}</span>
                  </li>
                ))
              ) : (
                <>
                  <li className="leading-snug flex gap-2">
                    <span className="text-blue-700 font-semibold shrink-0">·</span>
                    <span>Highest overall volume: TypeScript, Python, Java</span>
                  </li>
                  <li className="leading-snug flex gap-2">
                    <span className="text-blue-700 font-semibold shrink-0">·</span>
                    <span>Fastest mobile launch: Flutter & React Native</span>
                  </li>
                  <li className="leading-snug flex gap-2">
                    <span className="text-blue-700 font-semibold shrink-0">·</span>
                    <span>Highest salary-to-competition: Go, Rust, Swift</span>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('countries')}
              className="text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer whitespace-nowrap"
            >
              Explore by country
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('compare')}
              className="text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline cursor-pointer whitespace-nowrap"
            >
              Side-by-side compare
            </button>
          </div>
        </div>
      </section>

      {/* High-Density Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Complete Language Comparison Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {sortedTable.length} of {languages.length} languages · Click headers to sort
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigateTab('compare')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer whitespace-nowrap"
              >
                Compare {compareIds.length} selected →
              </button>
            )}
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                <th className="py-3 px-4 text-left font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    Language
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 text-left font-medium">Primary Use & Frameworks</th>
                <th className="py-3 px-4 text-right font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('demand')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    Demand
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('salary')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    {selectedCountry ? `${selectedCountry.code} Salary` : 'USD Range'}
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 text-left font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('learning')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    Learning Curve
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right font-medium">Compare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedTable.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-4 text-center text-sm text-slate-500">
                    No matching app languages found.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange('');
                        onSelectCategory('All');
                      }}
                      className="text-blue-700 hover:underline font-medium cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                sortedTable.map((lang) => {
                  const metric = selectedCountry ? lang.byCountry[selectedCountry.id] : null;
                  const demand = metric ? metric.demandIndex : lang.globalDemandIndex;
                  const demandLabel = getDemandLevel(demand);
                  const salaryDisplay = metric
                    ? metric.salaryLocalDisplay
                    : formatUsdRange(lang.globalSalaryUsdMin, lang.globalSalaryUsdMax);
                  const inCompare = compareIds.includes(lang.id);

                  return (
                    <tr
                      key={lang.id}
                      onClick={() => onInspect(lang)}
                      className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{lang.name}</div>
                        <div className="text-xs text-slate-500">{lang.categories[0]}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-800">{lang.primaryUse}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {lang.frameworks.slice(0, 3).join(' · ')}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                        <span
                          className={`text-xs font-medium ${
                            demandLabel === 'Very High'
                              ? 'text-emerald-700'
                              : demandLabel === 'High'
                              ? 'text-blue-700'
                              : demandLabel === 'Moderate'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {demand}/100 · {demandLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono tabular-nums text-slate-800 text-xs">
                        {salaryDisplay}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-700 text-xs">
                        {lang.learningDifficulty}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleCompare(lang.id)}
                          disabled={!inCompare && compareIds.length >= 3}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            inCompare
                              ? 'border-blue-700 bg-blue-50 text-blue-800 hover:bg-blue-100'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {inCompare ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" aria-hidden="true" />
                              Compare
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
