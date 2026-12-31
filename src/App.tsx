/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { COUNTRIES, LANGUAGES, formatUsdRange, getDemandLevel } from './data/marketData';
import { ActiveTab, AppCategory, LanguageRecord } from './types';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { OverviewView } from './components/OverviewView';
import { LanguagesView } from './components/LanguagesView';
import { CountryExplorerView } from './components/CountryExplorerView';
import { CompareView } from './components/CompareView';
import { LanguageDrawer } from './components/LanguageDrawer';
import { AndroidAppSheet } from './components/AndroidAppSheet';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';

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
  const [androidSheetOpen, setAndroidSheetOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        showToast('DevAtlas installed to your device');
      }
      return;
    }
    setAndroidSheetOpen(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (androidSheetOpen) {
          setAndroidSheetOpen(false);
        } else if (inspectedLanguage) {
          setInspectedLanguage(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedLanguage, androidSheetOpen]);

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
        onInstallClick={handleInstallClick}
        onExportCsv={handleExportCsv}
        isInstalled={isInstalled}
        compareCount={compareIds.length}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-10">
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
            onExportCsv={handleExportCsv}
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

      <footer className="border-t border-slate-200 bg-white mb-16 md:mb-0">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            DevAtlas · Indicative benchmarks reflecting typical mid-level app engineering demand and annual compensation across 10 major hiring hubs.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="text-slate-600 hover:text-blue-700 font-medium underline cursor-pointer whitespace-nowrap"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setAndroidSheetOpen(true)}
              className="text-slate-600 hover:text-blue-700 font-medium underline cursor-pointer whitespace-nowrap"
            >
              Install Guide
            </button>
          </div>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        compareCount={compareIds.length}
      />

      <LanguageDrawer
        language={inspectedLanguage}
        onClose={() => setInspectedLanguage(null)}
        compareIds={compareIds}
        onToggleCompare={handleToggleCompare}
        onOpenCompare={() => setActiveTab('compare')}
      />

      <AndroidAppSheet
        open={androidSheetOpen}
        onClose={() => setAndroidSheetOpen(false)}
        onNotify={showToast}
      />

      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-5 left-4 z-50 inline-flex items-center gap-2 px-3.5 py-2 bg-amber-600 text-white text-xs font-medium rounded-xl shadow-md"
        >
          <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
          Offline Mode — Using cached data
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-5 right-4 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-xl shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
