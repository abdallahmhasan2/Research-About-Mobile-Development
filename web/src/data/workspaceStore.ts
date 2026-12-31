import { WorkspaceData } from '../types/workspace';

export const WORKSPACE_STORAGE_KEY = 'devatlas-workspace-v1';

export const EMPTY_WORKSPACE: WorkspaceData = {
  tasks: [],
  notes: [],
  snippets: [],
  journal: [],
  goals: [],
  focusSessions: [],
};

export function createSampleWorkspace(): WorkspaceData {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  return {
    tasks: [
      {
        id: 'task-1',
        title: 'Compare Swift vs Kotlin hiring targets',
        description: 'Review salary ceilings across US, Germany, and Japan before picking next mobile track.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        quadrant: 'DO',
        tag: 'Career',
        dueDateLabel: 'Today',
        subtasks: ['Check US & Japan Swift rates', 'Check Germany Kotlin roles'],
        completedSubtasks: ['Check US & Japan Swift rates'],
        pomodoroCount: 1,
        createdAt: now,
      },
      {
        id: 'task-2',
        title: 'Refactor API client error handling',
        description: 'Standardize retry backoff and typed error states across mobile and web builds.',
        status: 'TODO',
        priority: 'MEDIUM',
        quadrant: 'SCHEDULE',
        tag: 'Android',
        dueDateLabel: 'Tomorrow',
        subtasks: ['Add unit tests', 'Verify offline cache fallback'],
        completedSubtasks: [],
        pomodoroCount: 0,
        createdAt: now,
      },
    ],
    notes: [
      {
        id: 'note-1',
        title: 'ADR-01: Shared Data Schema Across Web & Android',
        content:
          'Keep language benchmarks and country demand indices synchronized between web/src/data/marketData.ts (Web PWA) and app/src/main/java/com/example/data/MarketBenchmarksData.kt (Kotlin Compose).',
        category: 'ADR',
        tags: ['architecture', 'mobile'],
        pinned: true,
        updatedAt: now,
      },
    ],
    snippets: [
      {
        id: 'snip-1',
        title: 'Kotlin Safe Enum Parse',
        language: 'Kotlin',
        code: `inline fun <reified T : Enum<T>> safeParse(raw: String, fallback: T): T =\n    enumValues<T>().firstOrNull { it.name == raw } ?: fallback`,
        description: 'Safely map Firestore string enums without crashing on unknown values.',
        favorite: true,
        updatedAt: now,
      },
      {
        id: 'snip-2',
        title: 'TypeScript Safe LocalStorage Read',
        language: 'TypeScript',
        code: `export function readJson<T>(key: string, fallback: T): T {\n  try {\n    const raw = window.localStorage.getItem(key);\n    return raw ? (JSON.parse(raw) as T) : fallback;\n  } catch {\n    return fallback;\n  }\n}`,
        description: 'Guard JSON parsing in sandboxed iframes or privacy-mode browsers.',
        favorite: false,
        updatedAt: now,
      },
    ],
    journal: [
      {
        id: 'journal-1',
        dateKey: today,
        mood: 'FOCUSED',
        wins: 'Merged the DevAtlas Android workspace features with the language comparison web app.',
        blockers: 'Need to benchmark Kotlin Multiplatform vs Flutter for next prototype.',
        tomorrowFocus: 'Finish mobile navigation audit and test offline PWA launch.',
        createdAt: now,
      },
    ],
    goals: [
      {
        id: 'goal-1',
        title: 'Ship unified DevAtlas on Web & Android',
        timeframe: 'Q1 2027',
        progress: 65,
        status: 'ACTIVE',
        keyResults: [
          'Keep 10x10 country job matrix synced',
          'Add offline-ready Tasks, Vault & Dev Tools',
          'Test release build on physical Android device',
        ],
      },
    ],
    focusSessions: [
      {
        id: 'sess-1',
        taskTitle: 'Compare Swift vs Kotlin hiring targets',
        durationMinutes: 25,
        mode: 'FOCUS',
        completedAt: now,
      },
    ],
  };
}

export function loadWorkspace(): WorkspaceData {
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return createSampleWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceData>;
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      snippets: Array.isArray(parsed.snippets) ? parsed.snippets : [],
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : [],
    };
  } catch {
    return createSampleWorkspace();
  }
}

export function saveWorkspace(data: WorkspaceData): void {
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or restricted storage errors
  }
}
