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
import { WorkspaceView } from './components/WorkspaceView';
import { loadWorkspace, saveWorkspace } from './data/workspaceStore';
import { WorkspaceData } from './types/workspace';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';

const VALID_TABS: ActiveTab[] = ['overview', 'languages', 'countries', 'compare', 'workspace'];

function readInitialState() {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const saved = (() => {
    try {
      return JSON.parse(window.localStorage.getItem('devatlas-state') ?? '{}');
    } catch {
      return {};
    }
  })();

  const validCategories: Array<'All' | AppCategory> = [
    'All',
    'Native Mobile',
    'Cross-Platform',
    'Web & Full-Stack',
    'Backend & Enterprise',
  ];

  const isValidCountry = (id: unknown): id is string =>
    typeof id === 'string' &&
    (id === 'global' || COUNTRIES.some((country) => country.id === id));

  const isValidCategory = (cat: unknown): cat is 'All' | AppCategory =>
    typeof cat === 'string' &&
    validCategories.includes(cat as 'All' | AppCategory);

  const tabParam = params.get('tab');
  const activeTab: ActiveTab =
    tabParam && VALID_TABS.includes(tabParam as ActiveTab)
      ? (tabParam as ActiveTab)
      : VALID_TABS.includes(saved.activeTab) ? saved.activeTab : 'overview';

  const countryParam = params.get('country');
  const selectedCountryId = isValidCountry(countryParam)
    ? countryParam
    : isValidCountry(saved.selectedCountryId)
    ? saved.selectedCountryId
    : 'global';

  const categoryParam = params.get('category');
  const selectedCategory: 'All' | AppCategory = isValidCategory(categoryParam)
    ? categoryParam
    : isValidCategory(saved.selectedCategory)
    ? saved.selectedCategory
    : 'All';

  const compareParam = params.get('compare');
  const compareIds =
    compareParam !== null
      ? compareParam.split(',').filter((id) => LANGUAGES.some((language) => language.id === id)).slice(0, 3)
      : Array.isArray(saved.compareIds)
      ? saved.compareIds.filter((id: string) => LANGUAGES.some((language) => language.id === id)).slice(0, 3)
      : ['swift', 'kotlin', 'dart'];

  return {
    activeTab,
    selectedCountryId,
    selectedCategory,
    searchQuery: params.get('q') ?? saved.searchQuery ?? '',
    compareIds,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function App() {
  const initialState = readInitialState();
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialState.activeTab);
  const [selectedCountryId, setSelectedCountryId] = useState<string>(initialState.selectedCountryId);
  const [explorerCountryId, setExplorerCountryId] = useState<string>(
    initialState.selectedCountryId === 'global' ? 'us' : initialState.selectedCountryId
  );
  const [selectedCategory, setSelectedCategory] = useState<'All' | AppCategory>(initialState.selectedCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialState.searchQuery);
  const [compareIds, setCompareIds] = useState<string[]>(initialState.compareIds);
  const [inspectedLanguage, setInspectedLanguage] = useState<LanguageRecord | null>(null);
  const [androidSheetOpen, setAndroidSheetOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceData>(() => loadWorkspace());
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleUpdateWorkspace = (next: WorkspaceData) => {
    setWorkspace(next);
    saveWorkspace(next);
  };

  useEffect(() => {
    const state = {
      activeTab,
      selectedCountryId,
      selectedCategory,
      searchQuery,
      compareIds,
    };

    try {
      window.localStorage.setItem('devatlas-state', JSON.stringify(state));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }

    const params = new URLSearchParams({
      tab: activeTab,
      country: selectedCountryId,
      category: selectedCategory,
      compare: compareIds.join(','),
    });
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    }
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${params.toString()}`);
  }, [activeTab, selectedCountryId, selectedCategory, searchQuery, compareIds]);

  useEffect(() => {
    const restoreHash = () => {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const tab = params.get('tab');
      const country = params.get('country');
      const category = params.get('category');
      const compare = params.get('compare');

      const validCategories: Array<'All' | AppCategory> = [
        'All',
        'Native Mobile',
        'Cross-Platform',
        'Web & Full-Stack',
        'Backend & Enterprise',
      ];
      if (tab && VALID_TABS.includes(tab as ActiveTab)) setActiveTab(tab as ActiveTab);
      if (country && (country === 'global' || COUNTRIES.some((c) => c.id === country))) {
        setSelectedCountryId(country);
        if (country !== 'global') setExplorerCountryId(country);
      }
      if (category && validCategories.includes(category as 'All' | AppCategory)) {
        setSelectedCategory(category as 'All' | AppCategory);
      }
      if (params.has('q')) setSearchQuery(params.get('q') ?? '');
      if (compare !== null) {
        setCompareIds(compare.split(',').filter((id) => LANGUAGES.some((language) => language.id === id)).slice(0, 3));
      }
    };
    window.addEventListener('hashchange', restoreHash);
    return () => window.removeEventListener('hashchange', restoreHash);
  }, []);

  const handleShareView = async () => {
    const shareData = {
      title: 'DevAtlas',
      text: 'Explore app language demand and salary benchmarks.',
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        showToast('View shared');
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Share link copied');
      } else {
        showToast('Copy the address from your browser');
      }
    } catch (error) {
      const name = error && typeof error === 'object' && 'name' in error ? (error as { name?: string }).name : '';
      if (name !== 'AbortError') {
        showToast('Unable to share this view');
      }
    }
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      try {
        const accepted = await install();
        if (accepted) {
          showToast('DevAtlas installed to your device');
        }
      } catch {
        showToast('Unable to install DevAtlas. Try your browser menu instead.');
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
        onShareView={handleShareView}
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

        {activeTab === 'workspace' && (
          <WorkspaceView
            workspace={workspace}
            onUpdateWorkspace={handleUpdateWorkspace}
            onNotify={showToast}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mb-16 md:mb-0">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            About DevAtlas: Explore app-language hiring demand and indicative mid-level pay across 10 major markets. Figures are estimates, not guarantees.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="text-slate-600 hover:text-blue-700 font-medium underline cursor-pointer whitespace-nowrap"
            >
              Export data
            </button>
            <button
              type="button"
              onClick={() => setAndroidSheetOpen(true)}
              className="text-slate-600 hover:text-blue-700 font-medium underline cursor-pointer whitespace-nowrap"
            >
              Install help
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
