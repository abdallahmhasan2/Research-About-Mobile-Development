import { useState } from 'react';
import { Copy, RefreshCw, Plus, Trash2 } from 'lucide-react';
import { DevGoal, JournalEntry, JournalMood } from '../../types/workspace';

interface ToolsPanelProps {
  journal: JournalEntry[];
  goals: DevGoal[];
  onUpdateJournal: (entries: JournalEntry[]) => void;
  onUpdateGoals: (goals: DevGoal[]) => void;
  onNotify: (msg: string) => void;
}

export function ToolsPanel({
  journal,
  goals,
  onUpdateJournal,
  onUpdateGoals,
  onNotify,
}: ToolsPanelProps) {
  const [subTab, setSubTab] = useState<'utilities' | 'journal' | 'goals'>('utilities');

  // Utilities state
  const [jsonInput, setJsonInput] = useState('{"app":"DevAtlas","languages":10,"countries":10}');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [base64Input, setBase64Input] = useState('DevAtlas Web + Android');
  const [base64Output, setBase64Output] = useState('');
  const [uuid, setUuid] = useState(() =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : '550e8400-e29b-41d4-a716-446655440000'
  );
  const [unixInput, setUnixInput] = useState(() => String(Math.floor(Date.now() / 1000)));

  // Journal form
  const [mood, setMood] = useState<JournalMood>('FOCUSED');
  const [wins, setWins] = useState('');
  const [blockers, setBlockers] = useState('');
  const [tomorrowFocus, setTomorrowFocus] = useState('');

  // Goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTimeframe, setGoalTimeframe] = useState('Q1 2027');

  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, 2));
      setJsonError(null);
      onNotify('JSON formatted');
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const encodeBase64 = () => {
    try {
      setBase64Output(btoa(unescape(encodeURIComponent(base64Input))));
    } catch {
      onNotify('Unable to encode input');
    }
  };

  const decodeBase64 = () => {
    try {
      setBase64Output(decodeURIComponent(escape(atob(base64Input.trim()))));
    } catch {
      onNotify('Invalid Base64 string');
    }
  };

  const regenerateUuid = () => {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      setUuid(crypto.randomUUID());
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} copied`);
    } catch {
      onNotify('Unable to copy automatically');
    }
  };

  const parsedUnixMs = Number(unixInput) * (unixInput.trim().length > 11 ? 1 : 1000);
  const readableDate =
    Number.isFinite(parsedUnixMs) && unixInput.trim() !== ''
      ? new Date(parsedUnixMs).toUTCString()
      : 'Enter a valid Unix timestamp';

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wins.trim() && !blockers.trim() && !tomorrowFocus.trim()) return;
    const entry: JournalEntry = {
      id: `journal-${Date.now()}`,
      dateKey: new Date().toISOString().slice(0, 10),
      mood,
      wins: wins.trim(),
      blockers: blockers.trim(),
      tomorrowFocus: tomorrowFocus.trim(),
      createdAt: new Date().toISOString(),
    };
    onUpdateJournal([entry, ...journal]);
    setWins('');
    setBlockers('');
    setTomorrowFocus('');
    onNotify('Journal entry saved');
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const goal: DevGoal = {
      id: `goal-${Date.now()}`,
      title: goalTitle.trim(),
      timeframe: goalTimeframe.trim() || 'Q1 2027',
      progress: 0,
      status: 'ACTIVE',
      keyResults: [],
    };
    onUpdateGoals([goal, ...goals]);
    setGoalTitle('');
    onNotify('Goal added');
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-md">
        <button
          type="button"
          onClick={() => setSubTab('utilities')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'utilities'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Dev Utilities
        </button>
        <button
          type="button"
          onClick={() => setSubTab('journal')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'journal'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Journal ({journal.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('goals')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'goals'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Goals & OKRs ({goals.length})
        </button>
      </div>

      {subTab === 'utilities' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* JSON Formatter */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">JSON Formatter</h3>
              <button
                type="button"
                onClick={formatJson}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
              >
                Format & Validate
              </button>
            </div>
            <textarea
              value={jsonInput}
              onChange={(e) => {
                setJsonInput(e.target.value);
                setJsonError(null);
              }}
              rows={6}
              className="w-full p-3 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 resize-y"
            />
            {jsonError && <p className="text-xs text-red-700 font-medium">{jsonError}</p>}
          </div>

          {/* Base64 Encoder/Decoder */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Base64 Encoder / Decoder</h3>
            <textarea
              value={base64Input}
              onChange={(e) => setBase64Input(e.target.value)}
              rows={3}
              placeholder="Enter text or Base64 string..."
              className="w-full p-3 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={encodeBase64}
                className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer"
              >
                Encode
              </button>
              <button
                type="button"
                onClick={decodeBase64}
                className="px-3 py-1.5 text-xs font-medium text-slate-800 border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
              >
                Decode
              </button>
            </div>
            {base64Output && (
              <div className="p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-md break-all flex items-center justify-between gap-2">
                <span>{base64Output}</span>
                <button
                  type="button"
                  onClick={() => copyText(base64Output, 'Base64 output')}
                  aria-label="Copy Base64 output"
                  className="p-1.5 text-slate-500 hover:text-slate-900 shrink-0 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* UUID Generator */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">UUID v4 Generator</h3>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md font-mono text-xs text-slate-900 break-all">
              {uuid}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={regenerateUuid}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Generate
              </button>
              <button
                type="button"
                onClick={() => copyText(uuid, 'UUID')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
          </div>

          {/* Timestamp Converter */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Unix Timestamp Converter</h3>
            <input
              type="text"
              value={unixInput}
              onChange={(e) => setUnixInput(e.target.value)}
              className="w-full h-9 px-3 text-xs font-mono tabular-nums bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <div className="text-xs font-mono text-slate-700">{readableDate}</div>
            <button
              type="button"
              onClick={() => setUnixInput(String(Math.floor(Date.now() / 1000)))}
              className="px-3 py-1.5 text-xs font-medium text-slate-800 border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
            >
              Use Current Time
            </button>
          </div>
        </div>
      )}

      {subTab === 'journal' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveJournal}
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Daily Dev Log</h3>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as JournalMood)}
                aria-label="Mood"
                className="h-9 px-3 text-xs font-medium bg-white border border-slate-300 rounded-md cursor-pointer"
              >
                <option value="FLOW">Flow</option>
                <option value="FOCUSED">Focused</option>
                <option value="STEADY">Steady</option>
                <option value="TIRED">Tired</option>
                <option value="BLOCKED">Blocked</option>
              </select>
            </div>
            <input
              type="text"
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              placeholder="Shipped wins today..."
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <input
              type="text"
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              placeholder="Blockers or open questions..."
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <input
              type="text"
              value={tomorrowFocus}
              onChange={(e) => setTomorrowFocus(e.target.value)}
              placeholder="Top focus for tomorrow..."
              className="w-full h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Entry
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {journal.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
                No journal entries yet.
              </div>
            ) : (
              journal.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-white border border-slate-200 rounded-lg p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-mono text-slate-600">
                      {entry.dateKey} · {entry.mood}
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateJournal(journal.filter((j) => j.id !== entry.id))}
                      aria-label="Delete journal entry"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {entry.wins && (
                    <p className="text-sm text-slate-800">
                      <span className="font-semibold">Wins:</span> {entry.wins}
                    </p>
                  )}
                  {entry.blockers && (
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold">Blockers:</span> {entry.blockers}
                    </p>
                  )}
                  {entry.tomorrowFocus && (
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold">Next:</span> {entry.tomorrowFocus}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'goals' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddGoal}
            className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Add an engineering goal or OKR..."
              className="flex-1 h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <input
              type="text"
              value={goalTimeframe}
              onChange={(e) => setGoalTimeframe(e.target.value)}
              placeholder="Timeframe"
              className="sm:w-32 h-10 px-3 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Goal
            </button>
          </form>

          <div className="space-y-4">
            {goals.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
                No goals added yet.
              </div>
            ) : (
              goals.map((goal) => (
                <article
                  key={goal.id}
                  className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{goal.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {goal.timeframe} · {goal.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-mono tabular-nums font-semibold text-blue-700">
                        {goal.progress}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateGoals(goals.filter((g) => g.id !== goal.id))}
                        aria-label={`Delete ${goal.title}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={goal.progress}
                    aria-label={`Progress for ${goal.title}`}
                    onChange={(e) => {
                      const progress = Number(e.target.value);
                      onUpdateGoals(
                        goals.map((g) =>
                          g.id === goal.id
                            ? {
                                ...g,
                                progress,
                                status: progress === 100 ? 'COMPLETED' : 'ACTIVE',
                              }
                            : g
                        )
                      );
                    }}
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                  {goal.keyResults.length > 0 && (
                    <ul className="space-y-1 text-xs text-slate-600 pt-1">
                      {goal.keyResults.map((kr) => (
                        <li key={kr} className="flex gap-2">
                          <span className="text-blue-700 font-semibold">·</span>
                          <span>{kr}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
