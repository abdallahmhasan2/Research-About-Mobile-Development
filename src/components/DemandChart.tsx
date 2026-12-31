import { useState } from 'react';
import { CountryProfile, LanguageRecord } from '../types';
import { formatUsdRange, getDemandLevel } from '../data/marketData';

interface DemandChartProps {
  languages: LanguageRecord[];
  selectedCountry: CountryProfile | null;
  onInspect: (language: LanguageRecord) => void;
}

type ChartMode = 'demand' | 'salary';

export function DemandChart({ languages, selectedCountry, onInspect }: DemandChartProps) {
  const [mode, setMode] = useState<ChartMode>('demand');

  const sorted = [...languages].sort((a, b) => {
    if (mode === 'demand') {
      const valA = selectedCountry ? a.byCountry[selectedCountry.id].demandIndex : a.globalDemandIndex;
      const valB = selectedCountry ? b.byCountry[selectedCountry.id].demandIndex : b.globalDemandIndex;
      return valB - valA;
    }
    const midA = selectedCountry
      ? (a.byCountry[selectedCountry.id].salaryMinUsd + a.byCountry[selectedCountry.id].salaryMaxUsd) / 2
      : (a.globalSalaryUsdMin + a.globalSalaryUsdMax) / 2;
    const midB = selectedCountry
      ? (b.byCountry[selectedCountry.id].salaryMinUsd + b.byCountry[selectedCountry.id].salaryMaxUsd) / 2
      : (b.globalSalaryUsdMin + b.globalSalaryUsdMax) / 2;
    return midB - midA;
  });

  const maxSalary = Math.max(
    ...sorted.map((lang) =>
      selectedCountry ? lang.byCountry[selectedCountry.id].salaryMaxUsd : lang.globalSalaryUsdMax
    ),
    100000
  );

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {mode === 'demand' ? 'Relative Job Demand Index' : 'Mid-Level Annual Salary Range'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {selectedCountry
              ? `${selectedCountry.name} hiring market (${selectedCountry.currency} local pay shown in table)`
              : 'Global weighted average across 10 major hiring markets (USD equivalent)'}
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-md self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('demand')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'demand'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Job Demand
          </button>
          <button
            type="button"
            onClick={() => setMode('salary')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'salary'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Salary Range
          </button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          No languages match the current filters. Try clearing your search or choosing All categories.
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {sorted.map((lang) => {
            const metric = selectedCountry ? lang.byCountry[selectedCountry.id] : null;
            const demand = metric ? metric.demandIndex : lang.globalDemandIndex;
            const demandLabel = getDemandLevel(demand);
            const salaryMin = metric ? metric.salaryMinUsd : lang.globalSalaryUsdMin;
            const salaryMax = metric ? metric.salaryMaxUsd : lang.globalSalaryUsdMax;
            const salaryLabel = metric ? metric.salaryLocalDisplay : formatUsdRange(salaryMin, salaryMax);

            const startPct = (salaryMin / maxSalary) * 100;
            const widthPct = Math.max(((salaryMax - salaryMin) / maxSalary) * 100, 4);

            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => onInspect(lang)}
                className="w-full group grid grid-cols-[100px_1fr_92px] sm:grid-cols-[120px_1fr_140px] items-center gap-3 sm:gap-4 py-1.5 text-left hover:bg-slate-50 rounded px-2 -mx-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                <span className="text-sm font-medium text-slate-800 group-hover:text-blue-700 transition-colors truncate">
                  {lang.shortName}
                </span>

                {mode === 'demand' ? (
                  <div className="relative h-6 bg-slate-100 rounded overflow-hidden">
                    <div
                      className={`h-full rounded transition-transform origin-left duration-300 ${
                        demand >= 82
                          ? 'bg-blue-700'
                          : demand >= 64
                          ? 'bg-blue-500'
                          : demand >= 45
                          ? 'bg-slate-500'
                          : 'bg-slate-400'
                      }`}
                      style={{ width: `${demand}%` }}
                    />
                  </div>
                ) : (
                  <div className="relative h-6 bg-slate-100 rounded overflow-hidden">
                    <div
                      className="absolute top-1.5 bottom-1.5 bg-blue-700 rounded-sm group-hover:bg-blue-800 transition-colors"
                      style={{ left: `${startPct}%`, width: `${widthPct}%` }}
                    />
                  </div>
                )}

                <span className="text-xs font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                  {mode === 'demand' ? `${demand}/100 · ${demandLabel}` : salaryLabel}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Click any row to inspect frameworks, pros, cons, and full 10-country pay.</span>
        {mode === 'demand' ? (
          <span className="font-mono tabular-nums">Index scale: 0–100 relative hiring volume</span>
        ) : (
          <span className="font-mono tabular-nums">Bars show typical mid-level annual band</span>
        )}
      </div>
    </div>
  );
}
