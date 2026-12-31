import { X, ArrowRightLeft } from 'lucide-react';
import { COUNTRIES, formatUsdRange, getDemandLevel } from '../data/marketData';
import { LanguageRecord } from '../types';

interface LanguageDrawerProps {
  language: LanguageRecord | null;
  onClose: () => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenCompare: () => void;
}

export function LanguageDrawer({
  language,
  onClose,
  compareIds,
  onToggleCompare,
  onOpenCompare,
}: LanguageDrawerProps) {
  if (!language) return null;

  const isSelected = compareIds.includes(language.id);

  const countryRows = COUNTRIES.map((c) => ({
    country: c,
    metric: language.byCountry[c.id],
  })).sort((a, b) => b.metric.demandIndex - a.metric.demandIndex);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close detail panel"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer Panel (Bottom sheet on mobile, side drawer on desktop) */}
      <aside className="relative z-10 w-full sm:max-w-xl bg-white max-h-[90vh] sm:max-h-none sm:h-full rounded-t-3xl sm:rounded-none overflow-y-auto sm:border-l border-slate-200 flex flex-col">
        {/* Mobile Material 3 grab handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-1 shrink-0 bg-white sticky top-0 z-20">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" aria-hidden="true" />
        </div>

        <div className="sticky top-0 sm:top-0 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-3 sm:py-4 flex items-center justify-between gap-4 z-10">
          <div className="min-w-0">
            <h2
              id="language-drawer-title"
              className="text-xl font-bold text-slate-900 truncate"
            >
              {language.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {language.categories.join(' · ')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          <p className="text-sm leading-relaxed text-slate-700">{language.summary}</p>

          {/* Compact stats row */}
          <div className="grid grid-cols-3 border-y border-slate-200 py-4 gap-4">
            <div>
              <div className="text-xs text-slate-500">Global demand</div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {language.globalDemandIndex}/100
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                {getDemandLevel(language.globalDemandIndex)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Mid-level pay (USD)</div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {formatUsdRange(language.globalSalaryUsdMin, language.globalSalaryUsdMax)}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">Across 10 markets</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Learning curve</div>
              <div className="text-base font-semibold text-slate-900 mt-1">
                {language.learningDifficulty}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                {language.startupFreelanceFit} startup fit
              </div>
            </div>
          </div>

          {/* Core details */}
          <div className="space-y-2 text-sm">
            <div className="flex flex-col sm:flex-row sm:gap-4 py-1.5 border-b border-slate-100">
              <span className="text-slate-500 w-36 shrink-0">Popular frameworks</span>
              <span className="text-slate-900 font-medium">{language.frameworks.join(', ')}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4 py-1.5 border-b border-slate-100">
              <span className="text-slate-500 w-36 shrink-0">Supported platforms</span>
              <span className="text-slate-900">{language.platforms}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4 py-1.5 border-b border-slate-100">
              <span className="text-slate-500 w-36 shrink-0">Common industries</span>
              <span className="text-slate-900">{language.topIndustries.join(', ')}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-4 py-1.5">
              <span className="text-slate-500 w-36 shrink-0">Best for</span>
              <span className="text-slate-900">{language.bestFor}</span>
            </div>
          </div>

          {/* Pros & Trade-offs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Strengths</h3>
              <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                {language.strengths.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-emerald-700 font-semibold shrink-0">+</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Trade-offs</h3>
              <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                {language.tradeoffs.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-amber-700 font-semibold shrink-0">−</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Country-by-country table */}
          <div className="pt-2">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Job Demand & Salary by Country
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-md">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs border-b border-slate-200">
                    <th className="py-2.5 px-3 text-left font-medium">Market</th>
                    <th className="py-2.5 px-3 text-right font-medium">Demand</th>
                    <th className="py-2.5 px-3 text-right font-medium">Local pay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {countryRows.map(({ country, metric }) => {
                    const level = getDemandLevel(metric.demandIndex);
                    return (
                      <tr key={country.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 text-slate-900 font-medium whitespace-nowrap">
                          {country.name}
                          <span className="text-xs text-slate-400 font-mono ml-2">
                            {country.code}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                          <span
                            className={
                              level === 'Very High'
                                ? 'text-emerald-700'
                                : level === 'High'
                                ? 'text-blue-700'
                                : level === 'Moderate'
                                ? 'text-amber-700'
                                : 'text-slate-500'
                            }
                          >
                            {metric.demandIndex} · {level}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          {metric.salaryLocalDisplay}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-2">{language.ecosystemNote}</p>
          </div>
        </div>

        {/* Sticky footer actions */}
        <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleCompare(language.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isSelected
                ? 'border-blue-700 bg-blue-50 text-blue-800 hover:bg-blue-100'
                : 'border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            {isSelected ? 'Remove from Compare' : 'Add to Compare'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isSelected && compareIds.length < 3) {
                onToggleCompare(language.id);
              }
              onClose();
              onOpenCompare();
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Open Side-by-Side
          </button>
        </div>
      </aside>
    </div>
  );
}
