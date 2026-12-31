import { BarChart3, Code2, Globe, ArrowLeftRight, Layers } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  compareCount: number;
}

const ITEMS: Array<{
  id: ActiveTab;
  label: string;
  Icon: typeof BarChart3;
}> = [
  { id: 'overview', label: 'Overview', Icon: BarChart3 },
  { id: 'languages', label: 'Languages', Icon: Code2 },
  { id: 'countries', label: 'Countries', Icon: Globe },
  { id: 'compare', label: 'Compare', Icon: ArrowLeftRight },
  { id: 'workspace', label: 'Workspace', Icon: Layers },
];

export function BottomNav({ activeTab, onSelectTab, compareCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-inset"
            >
              <span
                className={`relative flex items-center justify-center w-12 h-8 rounded-full transition-colors ${
                  isActive ? 'bg-blue-100 text-blue-800' : 'text-slate-600'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                {id === 'compare' && compareCount > 0 && (
                  <span className="absolute -top-0.5 right-1 min-w-[16px] h-4 px-1 rounded-full bg-blue-700 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {compareCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[10px] leading-tight whitespace-nowrap ${
                  isActive ? 'font-semibold text-blue-800' : 'font-medium text-slate-600'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
