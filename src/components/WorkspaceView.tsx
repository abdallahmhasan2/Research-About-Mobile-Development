import { useState } from 'react';
import { WorkspaceData } from '../types/workspace';
import { createSampleWorkspace } from '../data/workspaceStore';
import { TasksFocusPanel } from './workspace/TasksFocusPanel';
import { VaultPanel } from './workspace/VaultPanel';
import { ToolsPanel } from './workspace/ToolsPanel';

interface WorkspaceViewProps {
  workspace: WorkspaceData;
  onUpdateWorkspace: (next: WorkspaceData) => void;
  onNotify: (msg: string) => void;
}

type WorkspaceSection = 'focus' | 'vault' | 'tools';

export function WorkspaceView({
  workspace,
  onUpdateWorkspace,
  onNotify,
}: WorkspaceViewProps) {
  const [section, setSection] = useState<WorkspaceSection>('focus');

  const isEmpty =
    workspace.tasks.length === 0 &&
    workspace.notes.length === 0 &&
    workspace.snippets.length === 0;

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Developer Workspace
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Merged from the DevAtlas Android suite: manage tasks with a Pomodoro focus timer, save notes and code snippets, track goals, and use built-in dev utilities. Data saves locally on this device.
          </p>
        </div>

        {isEmpty && (
          <button
            type="button"
            onClick={() => {
              onUpdateWorkspace(createSampleWorkspace());
              onNotify('Sample workspace loaded');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Load Sample Data
          </button>
        )}
      </section>

      {/* Section Switcher */}
      <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-md overflow-x-auto max-w-full">
        <button
          type="button"
          onClick={() => setSection('focus')}
          className={`px-4 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            section === 'focus'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Tasks & Focus ({workspace.tasks.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('vault')}
          className={`px-4 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            section === 'vault'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Knowledge Vault ({workspace.notes.length + workspace.snippets.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('tools')}
          className={`px-4 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            section === 'tools'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Dev Tools
        </button>
      </div>

      {section === 'focus' && (
        <TasksFocusPanel
          tasks={workspace.tasks}
          sessions={workspace.focusSessions}
          onUpdateTasks={(tasks) => onUpdateWorkspace({ ...workspace, tasks })}
          onAddSession={(session) =>
            onUpdateWorkspace({
              ...workspace,
              focusSessions: [session, ...workspace.focusSessions].slice(0, 50),
            })
          }
          onNotify={onNotify}
        />
      )}

      {section === 'vault' && (
        <VaultPanel
          notes={workspace.notes}
          snippets={workspace.snippets}
          onUpdateNotes={(notes) => onUpdateWorkspace({ ...workspace, notes })}
          onUpdateSnippets={(snippets) => onUpdateWorkspace({ ...workspace, snippets })}
          onNotify={onNotify}
        />
      )}

      {section === 'tools' && (
        <ToolsPanel
          journal={workspace.journal}
          goals={workspace.goals}
          onUpdateJournal={(journal) => onUpdateWorkspace({ ...workspace, journal })}
          onUpdateGoals={(goals) => onUpdateWorkspace({ ...workspace, goals })}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
