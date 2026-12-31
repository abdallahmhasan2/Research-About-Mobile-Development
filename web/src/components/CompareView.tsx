import { useMemo } from 'react';
import {
  COMPARE_PRESETS,
  COUNTRIES,
  formatUsdRange,
  getDemandLevel,
} from '../data/marketData';
import { LanguageRecord } from '../types';

interface CompareViewProps {
  languages: LanguageRecord[];
  compareIds: string[];
  onSetCompareIds: (ids: string[]) => void;
  selectedCountryId: string;
  onSelectCountryId: (id: string) => void;
  onInspect: (lang: LanguageRecord) => void;
}

const SERIES_COLORS = ['#1d4ed8', '#0f766e', '#b45309'];

export function CompareView({
  languages,
  compareIds,
  onSetCompareIds,
  selectedCountryId,
  onSelectCountryId,
  onInspect,
}: CompareViewProps) {
  const country = useMemo(
    () => (selectedCountryId === 'global' ? null : COUNTRIES.find((c) => c.id === selectedCountryId) ?? null),
    [selectedCountryId]
  );

  // Ensure 3 controllable slots
  const slots = [compareIds[0] ?? '', compareIds[1] ?? '', compareIds[2] ?? ''];

  const selectedLanguages = useMemo(
    () =>
      compareIds
        .map((id) => languages.find((l) => l.id === id))
        .filter((l): l is LanguageRecord => Boolean(l)),
    [compareIds, languages]
  );

  const handleSlotChange = (index: number, newId: string) => {
    const next = [...slots];
    next[index] = newId;
    const deduped = Array.from(new Set(next.filter(Boolean)));
    onSetCompareIds(deduped);
  };

  // Metrics for visual grouped comparison
  const maxSalaryObserved = Math.max(
    ...languages.map((l) =>
      country ? l.byCountry[country.id].salaryMaxUsd : l.globalSalaryUsdMax
    ),
    100000
  );

  const metricRows = useMemo(() => {
    return [
      {
        label: country ? `Job Demand (${country.code})` : 'Global Job Demand',
        getScore: (lang: LanguageRecord) =>
          country ? lang.byCountry[country.id].demandIndex : lang.globalDemandIndex,
        getDisplay: (lang: LanguageRecord) => {
          const v = country ? lang.byCountry[country.id].demandIndex : lang.globalDemandIndex;
          return `${v}/100`;
        },
      },
      {
        label: 'Salary Potential (Relative)',
        getScore: (lang: LanguageRecord) => {
          const mid = country
            ? (lang.byCountry[country.id].salaryMinUsd + lang.byCountry[country.id].salaryMaxUsd) / 2
            : (lang.globalSalaryUsdMin + lang.globalSalaryUsdMax) / 2;
          return Math.round((mid / maxSalaryObserved) * 100);
        },
        getDisplay: (lang: LanguageRecord) =>
          country
            ? lang.byCountry[country.id].salaryLocalDisplay
            : formatUsdRange(lang.globalSalaryUsdMin, lang.globalSalaryUsdMax),
      },
      {
        label: 'Cross-Platform Reach',
        getScore: (lang: LanguageRecord) => lang.crossPlatformScore,
        getDisplay: (lang: LanguageRecord) => `${lang.crossPlatformScore}/100`,
      },
      {
        label: 'Speed to Learn',
        getScore: (lang: LanguageRecord) => lang.learningSpeedScore,
        getDisplay: (lang: LanguageRecord) => `${lang.learningSpeedScore}/100`,
      },
    ];
  }, [country, maxSalaryObserved]);

  return (
    <div className="space-y-8">
      <section className="pt-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Side-by-Side Comparison
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Compare up to three app programming languages across job demand, compensation, cross-platform reach, and learning curve—optionally tuned to any country.
        </p>
      </section>

      {/* Presets & Country Lens */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">Quick presets:</span>
            {COMPARE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSetCompareIds(preset.ids)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 shrink-0">
            <span>Country lens:</span>
            <select
              value={selectedCountryId}
              onChange={(e) => onSelectCountryId(e.target.value)}
              className="h-9 px-3 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
            >
              <option value="global">Global Average</option>
              {COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.currency})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Slot selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          {slots.map((slotId, index) => (
            <label key={index} className="block">
              <span className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: SERIES_COLORS[index] }}
                />
                Language {index + 1}
              </span>
              <select
                value={slotId}
                onChange={(e) => handleSlotChange(index, e.target.value)}
                className="w-full h-10 px-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
              >
                <option value="">None (Optional)</option>
                {languages.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      {selectedLanguages.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <p className="text-sm text-slate-600">
            Select at least two languages above or click a preset to compare them side by side.
          </p>
        </div>
      ) : (
        <>
          {/* Visual Metric Comparison */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900">
                Head-to-Head Scorecard
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
                {selectedLanguages.map((lang, idx) => (
                  <span key={lang.id} className="inline-flex items-center gap-1.5 font-medium">
                    <span
                      aria-hidden="true"
                      className="inline-block w-2.5 h-2.5 rounded-xs"
                      style={{ backgroundColor: SERIES_COLORS[idx] }}
                    />
                    {lang.shortName}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              {metricRows.map((row) => (
                <div key={row.label} className="space-y-3">
                  <div className="text-sm font-semibold text-slate-800">{row.label}</div>
                  <div className="space-y-2.5">
                    {selectedLanguages.map((lang, idx) => {
                      const pct = Math.min(Math.max(row.getScore(lang), 5), 100);
                      return (
                        <div
                          key={lang.id}
                          className="grid grid-cols-[90px_1fr_105px] items-center gap-3 text-xs"
                        >
                          <span className="text-slate-700 font-medium truncate">
                            {lang.shortName}
                          </span>
                          <div className="h-5 bg-slate-100 rounded overflow-hidden">
                            <div
                              className="h-full rounded transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: SERIES_COLORS[idx],
                              }}
                            />
                          </div>
                          <span className="font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                            {row.getDisplay(lang)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Detailed Attribute Matrix */}
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="py-3.5 px-5 text-left text-xs font-medium text-slate-600 w-48">
                      Criteria
                    </th>
                    {selectedLanguages.map((lang) => (
                      <th key={lang.id} className="py-3.5 px-5 text-left">
                        <button
                          type="button"
                          onClick={() => onInspect(lang)}
                          className="text-base font-bold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer text-left"
                        >
                          {lang.name}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Job Demand Rating
                    </td>
                    {selectedLanguages.map((lang) => {
                      const d = country
                        ? lang.byCountry[country.id].demandIndex
                        : lang.globalDemandIndex;
                      const level = getDemandLevel(d);
                      return (
                        <td key={lang.id} className="py-3.5 px-5 font-mono tabular-nums text-xs">
                          <span className="font-semibold text-slate-900">{d}/100</span>
                          <span className="text-slate-500 ml-1.5">· {level}</span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Mid-Level Salary
                    </td>
                    {selectedLanguages.map((lang) => (
                      <td
                        key={lang.id}
                        className="py-3.5 px-5 font-mono tabular-nums text-xs font-medium text-slate-900"
                      >
                        {country
                          ? lang.byCountry[country.id].salaryLocalDisplay
                          : formatUsdRange(lang.globalSalaryUsdMin, lang.globalSalaryUsdMax)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Target Platforms
                    </td>
                    {selectedLanguages.map((lang) => (
                      <td key={lang.id} className="py-3.5 px-5 text-xs text-slate-700 leading-relaxed">
                        {lang.platforms}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Top Frameworks
                    </td>
                    {selectedLanguages.map((lang) => (
                      <td key={lang.id} className="py-3.5 px-5 text-xs text-slate-800 font-medium">
                        {lang.frameworks.join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Learning Curve
                    </td>
                    {selectedLanguages.map((lang) => (
                      <td key={lang.id} className="py-3.5 px-5 text-xs text-slate-700">
                        {lang.learningDifficulty}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Enterprise Fit
                    </td>
                    {selectedLanguages.map((lang) => (
                      <td key={lang.id} className="py-3.5 px-5 text-xs text-slate-700">
                        {lang.enterpriseFit}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Startup / Freelance Fit
                    </td>
                    {selectedLanguages.map((lang) => (
                      <td key={lang.id} className="py-3.5 px-5 text-xs text-slate-700">
                        {lang.startupFreelanceFit}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Strongest Hiring Countries
                    </td>
                    {selectedLanguages.map((lang) => {
                      const top3 = [...COUNTRIES]
                        .sort(
                          (a, b) =>
                            lang.byCountry[b.id].demandIndex -
                            lang.byCountry[a.id].demandIndex
                        )
                        .slice(0, 3)
                        .map((c) => c.name);
                      return (
                        <td key={lang.id} className="py-3.5 px-5 text-xs text-slate-800">
                          {top3.join(', ')}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-xs font-medium text-slate-500">
                      Best Career Verdict
                    </td>
                    {selectedLanguages.map((lang) => (
                      <td
                        key={lang.id}
                        className="py-3.5 px-5 text-xs text-slate-700 leading-relaxed"
                      >
                        {lang.bestFor}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
