export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type EisenhowerQuadrant = 'DO' | 'SCHEDULE' | 'DELEGATE' | 'DROP';
export type NoteCategory = 'NOTE' | 'ADR' | 'MEETING' | 'BUG' | 'RETRO' | 'SPEC';
export type JournalMood = 'FLOW' | 'FOCUSED' | 'STEADY' | 'TIRED' | 'BLOCKED';
export type GoalStatus = 'ACTIVE' | 'COMPLETED' | 'PAUSED';
export type TimerMode = 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK';

export interface DevTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  quadrant: EisenhowerQuadrant;
  tag: string;
  dueDateLabel: string;
  subtasks: string[];
  completedSubtasks: string[];
  pomodoroCount: number;
  createdAt: string;
}

export interface DevNote {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  tags: string[];
  pinned: boolean;
  updatedAt: string;
}

export interface CodeSnippet {
  id: string;
  title: string;
  language: string;
  code: string;
  description: string;
  favorite: boolean;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  dateKey: string;
  mood: JournalMood;
  wins: string;
  blockers: string;
  tomorrowFocus: string;
  createdAt: string;
}

export interface DevGoal {
  id: string;
  title: string;
  timeframe: string;
  progress: number;
  status: GoalStatus;
  keyResults: string[];
}

export interface FocusSession {
  id: string;
  taskTitle: string;
  durationMinutes: number;
  mode: TimerMode;
  completedAt: string;
}

export interface WorkspaceData {
  tasks: DevTask[];
  notes: DevNote[];
  snippets: CodeSnippet[];
  journal: JournalEntry[];
  goals: DevGoal[];
  focusSessions: FocusSession[];
}

export const SNIPPET_LANGUAGES = [
  'Kotlin',
  'TypeScript',
  'Python',
  'Swift',
  'Dart',
  'JavaScript',
  'Go',
  'Rust',
  'SQL',
  'Bash',
  'JSON',
  'YAML',
  'C++',
] as const;

export const TIMER_DURATIONS: Record<TimerMode, number> = {
  FOCUS: 25,
  SHORT_BREAK: 5,
  LONG_BREAK: 15,
};
