import { useMemo } from 'react';
import { COUNTRIES, getDemandLevel, getLanguageById } from '../data/marketData';
import { LanguageRecord } from '../types';

interface CountryExplorerViewProps {
  languages: LanguageRecord[];
  selectedCountryId: string;
  onSelectCountryId: (id: string) => void;
  onInspect: (lang: LanguageRecord) => void;
}

export function CountryExplorerView({
  languages,
  selectedCountryId,
  onSelectCountryId,
  onInspect,
}: CountryExplorerViewProps) {
  const country = useMemo(
    () => COUNTRIES.find((c) => c.id === selectedCountryId) ?? COUNTRIES[0],
    [selectedCountryId]
  );

  const ranked = useMemo(() => {
    return [...languages]
      .map((lang) => ({
        lang,
        metric: lang.byCountry[country.id],
      }))
      .sort((a, b) => b.metric.demandIndex - a.metric.demandIndex);
  }, [languages, country.id]);

  const topOverall = getLanguageById(country.topOverallPickId);
  const topMobile = getLanguageById(country.topMobilePickId);

  return (
    <div className="space-y-8">
      <section className="pt-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Job Demand by Country
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Select a hiring market to see which app programming languages dominate local job postings, typical mid-level pay in local currency, and the best choice for mobile versus web careers.
        </p>
      </section>

      {/* Country selector strip */}
      <div
        role="tablist"
        aria-label="Select country"
        className="flex flex-wrap gap-2"
      >
        {COUNTRIES.map((c) => {
          const active = c.id === country.id;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCountryId(c.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="font-mono mr-1.5 opacity-75">{c.code}</span>
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Selected Country Header + Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-slate-100 pb-6">
          <div className="max-w-2xl">
            <div className="text-xs text-slate-500">
              {country.region} · Currency: {country.currency}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {country.name} — {country.verdictTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">
              {country.verdictBody}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-4 shrink-0 lg:border-l lg:border-slate-200 lg:pl-8">
            <div>
              <div className="text-xs text-slate-500">Best Overall Stack</div>
              <div className="text-lg font-semibold text-slate-900 mt-0.5">
                {topOverall?.shortName}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Best Mobile Pick</div>
              <div className="text-lg font-semibold text-slate-900 mt-0.5">
                {topMobile?.shortName}
              </div>
            </div>
            <div className="col-span-2">
              <div className="text-xs text-slate-500">Major Tech Hubs</div>
              <div className="text-sm font-medium text-slate-800 mt-0.5">
                {country.techHubs}
              </div>
            </div>
          </div>
        </div>

        {/* Local insights row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Key Market Drivers</h3>
            <ul className="space-y-2 text-slate-700">
              {country.marketHighlights.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-blue-700 font-semibold shrink-0">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold text-slate-900">Remote & Work Model</h3>
              <p className="text-slate-600 mt-1 leading-relaxed">{country.remoteOutlook}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Relocation & Visa Outlook</h3>
              <p className="text-slate-600 mt-1 leading-relaxed">{country.visaAndWorkNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ranked Local Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            All 10 Languages Ranked in {country.name}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Ordered by local hiring demand index · Mid-level compensation shown in {country.currency}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                <th className="py-3 px-4 text-left font-medium w-12">Rank</th>
                <th className="py-3 px-4 text-left font-medium">Language</th>
                <th className="py-3 px-4 text-left font-medium w-56">Relative Demand</th>
                <th className="py-3 px-4 text-right font-medium">Local Salary Range</th>
                <th className="py-3 px-4 text-left font-medium">Best Career Track</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ranked.map(({ lang, metric }, index) => {
                const level = getDemandLevel(metric.demandIndex);
                return (
                  <tr
                    key={lang.id}
                    onClick={() => onInspect(lang)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500 text-xs">
                      {String(index + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{lang.name}</div>
                      <div className="text-xs text-slate-500">
                        {lang.frameworks.slice(0, 2).join(', ')}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              metric.demandIndex >= 82
                                ? 'bg-blue-700'
                                : metric.demandIndex >= 64
                                ? 'bg-blue-500'
                                : 'bg-slate-400'
                            }`}
                            style={{ width: `${metric.demandIndex}%` }}
                          />
                        </div>
                        <span
                          className={`text-xs font-mono tabular-nums whitespace-nowrap w-24 text-right ${
                            level === 'Very High'
                              ? 'text-emerald-700'
                              : level === 'High'
                              ? 'text-blue-700'
                              : level === 'Moderate'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {metric.demandIndex} · {level}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-900 whitespace-nowrap">
                      {metric.salaryLocalDisplay}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{lang.bestFor}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
