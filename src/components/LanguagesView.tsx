import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { CATEGORY_OPTIONS, COUNTRIES, formatUsdRange, getDemandLevel } from '../data/marketData';
import { AppCategory, LanguageRecord } from '../types';

interface LanguagesViewProps {
  languages: LanguageRecord[];
  onInspect: (lang: LanguageRecord) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenCompare: () => void;
}

export function LanguagesView({
  languages,
  onInspect,
  compareIds,
  onToggleCompare,
  onOpenCompare,
}: LanguagesViewProps) {
  const [category, setCategory] = useState<'All' | AppCategory>('All');

  const filtered = languages.filter(
    (l) => category === 'All' || l.categories.includes(category)
  );

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Language Directory
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Every major language for mobile, web, cross-platform, and backend applications—along with where each shines and which countries hire it most aggressively.
          </p>
        </div>

        {compareIds.length >= 2 && (
          <button
            type="button"
            onClick={onOpenCompare}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            Compare {compareIds.length} Selected
          </button>
        )}
      </section>

      {/* Filter Tabs */}
      <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-md overflow-x-auto max-w-full">
        {CATEGORY_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setCategory(opt)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === opt
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((lang) => {
          const topMarkets = [...COUNTRIES]
            .sort((a, b) => lang.byCountry[b.id].demandIndex - lang.byCountry[a.id].demandIndex)
            .slice(0, 3)
            .map((c) => c.name);
          const inCompare = compareIds.includes(lang.id);
          const demandLevel = getDemandLevel(lang.globalDemandIndex);

          return (
            <article
              key={lang.id}
              className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{lang.name}</h2>
                    <div className="text-xs text-slate-500 mt-1">
                      {lang.categories.join(' · ')}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                      {lang.globalDemandIndex}/100
                    </div>
                    <div
                      className={`text-xs font-medium ${
                        demandLevel === 'Very High'
                          ? 'text-emerald-700'
                          : demandLevel === 'High'
                          ? 'text-blue-700'
                          : demandLevel === 'Moderate'
                          ? 'text-amber-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {demandLevel} demand
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mt-4">{lang.summary}</p>

                <dl className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                  <div>
                    <dt className="text-slate-500">Top Frameworks</dt>
                    <dd className="text-slate-900 font-medium mt-0.5">
                      {lang.frameworks.slice(0, 3).join(', ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Global USD Range</dt>
                    <dd className="text-slate-900 font-mono tabular-nums font-medium mt-0.5">
                      {formatUsdRange(lang.globalSalaryUsdMin, lang.globalSalaryUsdMax)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Learning Curve</dt>
                    <dd className="text-slate-900 font-medium mt-0.5">
                      {lang.learningDifficulty}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Strongest Markets</dt>
                    <dd className="text-slate-900 font-medium mt-0.5">
                      {topMarkets.join(', ')}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onInspect(lang)}
                  className="text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer whitespace-nowrap"
                >
                  View country breakdown
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCompare(lang.id)}
                  disabled={!inCompare && compareIds.length >= 3}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    inCompare
                      ? 'border-blue-700 bg-blue-50 text-blue-800 hover:bg-blue-100'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {inCompare ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Selected
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Compare
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
