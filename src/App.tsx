/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { COUNTRIES, LANGUAGES, formatUsdRange, getDemandLevel } from './data/marketData';
import { ActiveTab, AppCategory, LanguageRecord } from './types';
import { TopBar } from './components/TopBar';
import { OverviewView } from './components/OverviewView';
import { LanguagesView } from './components/LanguagesView';
import { CountryExplorerView } from './components/CountryExplorerView';
import { CompareView } from './components/CompareView';
import { LanguageDrawer } from './components/LanguageDrawer';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedCountryId, setSelectedCountryId] = useState<string>('global');
  const [explorerCountryId, setExplorerCountryId] = useState<string>('us');
  const [selectedCategory, setSelectedCategory] = useState<'All' | AppCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [compareIds, setCompareIds] = useState<string[]>(['swift', 'kotlin', 'dart']);
  const [inspectedLanguage, setInspectedLanguage] = useState<LanguageRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inspectedLanguage) {
        setInspectedLanguage(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedLanguage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        showToast('You can compare up to 3 languages at once.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSelectCountryLens = (id: string) => {
    setSelectedCountryId(id);
    if (id !== 'global') {
      setExplorerCountryId(id);
    }
  };

  const handleExportCsv = () => {
    const activeCountry =
      activeTab === 'countries'
        ? COUNTRIES.find((c) => c.id === explorerCountryId) ?? null
        : selectedCountryId === 'global'
        ? null
        : COUNTRIES.find((c) => c.id === selectedCountryId) ?? null;

    const headers = [
      'Language',
      'Categories',
      'Primary Use',
      'Frameworks',
      activeCountry ? `${activeCountry.name} Demand Index` : 'Global Demand Index',
      activeCountry ? `${activeCountry.name} Demand Level` : 'Global Demand Level',
      activeCountry
        ? `${activeCountry.name} Salary (${activeCountry.currency})`
        : 'Global Mid-Level Salary (USD)',
      'Learning Difficulty',
      'Enterprise Fit',
      'Startup & Freelance Fit',
      'Best For',
    ];

    const rows = LANGUAGES.map((lang) => {
      const metric = activeCountry ? lang.byCountry[activeCountry.id] : null;
      const demand = metric ? metric.demandIndex : lang.globalDemandIndex;
      const salary = metric
        ? metric.salaryLocalDisplay
        : formatUsdRange(lang.globalSalaryUsdMin, lang.globalSalaryUsdMax);

      return [
        lang.name,
        lang.categories.join('; '),
        lang.primaryUse,
        lang.frameworks.join('; '),
        demand,
        getDemandLevel(demand),
        salary,
        lang.learningDifficulty,
        lang.enterpriseFit,
        lang.startupFreelanceFit,
        lang.bestFor,
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    const csvContent = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeCountry
      ? `app-languages-${activeCountry.id}.csv`
      : 'app-languages-global.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${activeCountry ? activeCountry.name : 'global'} comparison CSV`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportCsv={handleExportCsv}
        compareCount={compareIds.length}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === 'overview' && (
          <OverviewView
            languages={LANGUAGES}
            selectedCountryId={selectedCountryId}
            onSelectCountryId={handleSelectCountryLens}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onInspect={setInspectedLanguage}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'languages' && (
          <LanguagesView
            languages={LANGUAGES}
            onInspect={setInspectedLanguage}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setActiveTab('compare')}
          />
        )}

        {activeTab === 'countries' && (
          <CountryExplorerView
            languages={LANGUAGES}
            selectedCountryId={explorerCountryId}
            onSelectCountryId={(id) => {
              setExplorerCountryId(id);
              setSelectedCountryId(id);
            }}
            onInspect={setInspectedLanguage}
          />
        )}

        {activeTab === 'compare' && (
          <CompareView
            languages={LANGUAGES}
            compareIds={compareIds}
            onSetCompareIds={setCompareIds}
            selectedCountryId={selectedCountryId}
            onSelectCountryId={handleSelectCountryLens}
            onInspect={setInspectedLanguage}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            DevAtlas · Indicative benchmarks reflecting typical mid-level app engineering demand and annual compensation across 10 major hiring hubs.
          </p>
          <p className="whitespace-nowrap shrink-0">
            Actual offers vary by seniority, company size, and city.
          </p>
        </div>
      </footer>

      <LanguageDrawer
        language={inspectedLanguage}
        onClose={() => setInspectedLanguage(null)}
        compareIds={compareIds}
        onToggleCompare={handleToggleCompare}
        onOpenCompare={() => setActiveTab('compare')}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-md shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
