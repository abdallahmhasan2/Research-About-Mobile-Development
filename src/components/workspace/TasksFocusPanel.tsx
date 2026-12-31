import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Check, Plus, Trash2, CheckCircle2, Circle, Clock } from 'lucide-react';
import {
  DevTask,
  EisenhowerQuadrant,
  FocusSession,
  TIMER_DURATIONS,
  TaskPriority,
  TaskStatus,
  TimerMode,
} from '../../types/workspace';

interface TasksFocusPanelProps {
  tasks: DevTask[];
  sessions: FocusSession[];
  onUpdateTasks: (tasks: DevTask[]) => void;
  onAddSession: (session: FocusSession) => void;
  onNotify: (msg: string) => void;
}

const MODE_LABELS: Record<TimerMode, string> = {
  FOCUS: 'Focus (25m)',
  SHORT_BREAK: 'Short Break (5m)',
  LONG_BREAK: 'Long Break (15m)',
};

const QUADRANT_LABELS: Record<EisenhowerQuadrant, string> = {
  DO: 'Do Now',
  SCHEDULE: 'Schedule',
  DELEGATE: 'Delegate',
  DROP: 'Backlog',
};

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  URGENT: 'text-red-700',
  HIGH: 'text-amber-700',
  MEDIUM: 'text-blue-700',
  LOW: 'text-slate-500',
};

export function TasksFocusPanel({
  tasks,
  sessions,
  onUpdateTasks,
  onAddSession,
  onNotify,
}: TasksFocusPanelProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [quadrant, setQuadrant] = useState<EisenhowerQuadrant>('DO');

  // Pomodoro state
  const [timerMode, setTimerMode] = useState<TimerMode>('FOCUS');
  const [secondsLeft, setSecondsLeft] = useState(TIMER_DURATIONS.FOCUS * 60);
  const [running, setRunning] = useState(false);
  const [linkedTaskId, setLinkedTaskId] = useState<string>(tasks[0]?.id ?? '');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const task = tasks.find((t) => t.id === linkedTaskId);
          onAddSession({
            id: `sess-${Date.now()}`,
            taskTitle: task?.title ?? 'Unlinked focus session',
            durationMinutes: TIMER_DURATIONS[timerMode],
            mode: timerMode,
            completedAt: new Date().toISOString(),
          });
          if (timerMode === 'FOCUS' && task) {
            onUpdateTasks(
              tasks.map((t) =>
                t.id === task.id ? { ...t, pomodoroCount: t.pomodoroCount + 1 } : t
              )
            );
          }
          onNotify(`${MODE_LABELS[timerMode]} completed`);
          return TIMER_DURATIONS[timerMode] * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, timerMode, linkedTaskId, tasks, onAddSession, onUpdateTasks, onNotify]);

  const switchMode = (mode: TimerMode) => {
    setRunning(false);
    setTimerMode(mode);
    setSecondsLeft(TIMER_DURATIONS[mode] * 60);
  };

  const handleCompleteNow = () => {
    setRunning(false);
    const task = tasks.find((t) => t.id === linkedTaskId);
    onAddSession({
      id: `sess-${Date.now()}`,
      taskTitle: task?.title ?? 'Quick focus session',
      durationMinutes: TIMER_DURATIONS[timerMode],
      mode: timerMode,
      completedAt: new Date().toISOString(),
    });
    if (timerMode === 'FOCUS' && task) {
      onUpdateTasks(
        tasks.map((t) =>
          t.id === task.id ? { ...t, pomodoroCount: t.pomodoroCount + 1 } : t
        )
      );
    }
    setSecondsLeft(TIMER_DURATIONS[timerMode] * 60);
    onNotify('Session logged');
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const next: DevTask = {
      id: `task-${Date.now()}`,
      title: trimmed,
      description: '',
      status: 'TODO',
      priority,
      quadrant,
      tag: tag.trim() || 'General',
      dueDateLabel: 'Today',
      subtasks: [],
      completedSubtasks: [],
      pomodoroCount: 0,
      createdAt: new Date().toISOString(),
    };
    onUpdateTasks([next, ...tasks]);
    if (!linkedTaskId) setLinkedTaskId(next.id);
    setTitle('');
    setTag('');
    onNotify('Task added');
  };

  const toggleStatus = (id: string) => {
    onUpdateTasks(
      tasks.map((t) => {
        if (t.id !== id) return t;
        const nextStatus: TaskStatus =
          t.status === 'TODO' ? 'IN_PROGRESS' : t.status === 'IN_PROGRESS' ? 'DONE' : 'TODO';
        return { ...t, status: nextStatus };
      })
    );
  };

  const deleteTask = (id: string) => {
    onUpdateTasks(tasks.filter((t) => t.id !== id));
    if (linkedTaskId === id) setLinkedTaskId('');
  };

  const toggleSubtask = (taskId: string, sub: string) => {
    onUpdateTasks(
      tasks.map((t) => {
        if (t.id !== taskId) return t;
        const done = t.completedSubtasks.includes(sub);
        return {
          ...t,
          completedSubtasks: done
            ? t.completedSubtasks.filter((s) => s !== sub)
            : [...t.completedSubtasks, sub],
        };
      })
    );
  };

  const filtered = tasks.filter((t) => statusFilter === 'ALL' || t.status === statusFilter);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const totalFocusMins = sessions
    .filter((s) => s.mode === 'FOCUS')
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Tasks Column */}
      <div className="lg:col-span-2 space-y-5">
        <form
          onSubmit={handleAddTask}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a developer task..."
              className="flex-1 h-10 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Tag (e.g. Android)"
              className="sm:w-36 h-10 px-3 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                aria-label="Task priority"
                className="h-9 px-2.5 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
              >
                <option value="LOW">Low priority</option>
                <option value="MEDIUM">Medium priority</option>
                <option value="HIGH">High priority</option>
                <option value="URGENT">Urgent priority</option>
              </select>
              <select
                value={quadrant}
                onChange={(e) => setQuadrant(e.target.value as EisenhowerQuadrant)}
                aria-label="Task quadrant"
                className="h-9 px-2.5 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
              >
                <option value="DO">Do Now</option>
                <option value="SCHEDULE">Schedule</option>
                <option value="DELEGATE">Delegate</option>
                <option value="DROP">Backlog</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Task
            </button>
          </div>
        </form>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-md">
            {(['ALL', 'TODO', 'IN_PROGRESS', 'DONE'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status === 'ALL'
                  ? `All (${tasks.length})`
                  : status === 'TODO'
                  ? 'To Do'
                  : status === 'IN_PROGRESS'
                  ? 'In Progress'
                  : 'Done'}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {tasks.filter((t) => t.status === 'DONE').length}/{tasks.length} completed
          </span>
        </div>

        {/* Task list */}
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No tasks in this view. Add one above to get started.
            </div>
          ) : (
            filtered.map((task) => {
              const isDone = task.status === 'DONE';
              return (
                <div key={task.id} className="p-4 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(task.id)}
                    aria-label={`Cycle status for ${task.title}`}
                    className="mt-0.5 text-slate-400 hover:text-blue-700 cursor-pointer shrink-0"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : task.status === 'IN_PROGRESS' ? (
                      <Clock className="w-5 h-5 text-blue-700" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-sm font-semibold ${
                        isDone ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className={`font-medium ${PRIORITY_STYLES[task.priority]}`}>
                        {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{QUADRANT_LABELS[task.quadrant]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.tag}</span>
                      {task.pomodoroCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {task.pomodoroCount} focus
                          </span>
                        </>
                      )}
                    </div>

                    {task.subtasks.length > 0 && (
                      <ul className="mt-2.5 space-y-1.5">
                        {task.subtasks.map((sub) => {
                          const subDone = task.completedSubtasks.includes(sub);
                          return (
                            <li key={sub}>
                              <button
                                type="button"
                                onClick={() => toggleSubtask(task.id, sub)}
                                className="inline-flex items-center gap-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                <span
                                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                                    subDone
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'border-slate-300'
                                  }`}
                                >
                                  {subDone && <Check className="w-2.5 h-2.5" />}
                                </span>
                                <span className={subDone ? 'line-through text-slate-400' : ''}>
                                  {sub}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Pomodoro Timer Column */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Focus Timer</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
            {totalFocusMins} focus mins logged · {sessions.length} sessions
          </p>
        </div>

        <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-md gap-1">
          {(['FOCUS', 'SHORT_BREAK', 'LONG_BREAK'] as TimerMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => switchMode(mode)}
              className={`py-1.5 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                timerMode === mode
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {mode === 'FOCUS' ? 'Focus' : mode === 'SHORT_BREAK' ? 'Short' : 'Long'}
            </button>
          ))}
        </div>

        <div className="py-6 text-center border-y border-slate-100">
          <div className="text-5xl font-bold font-mono tabular-nums tracking-tight text-slate-900">
            {mins}:{secs}
          </div>
          <div className="text-xs text-slate-500 mt-2">{MODE_LABELS[timerMode]}</div>
        </div>

        <label className="block text-xs text-slate-600">
          <span className="block mb-1.5">Link to task</span>
          <select
            value={linkedTaskId}
            onChange={(e) => setLinkedTaskId(e.target.value)}
            className="w-full h-9 px-2.5 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 cursor-pointer"
          >
            <option value="">No linked task</option>
            {tasks
              .filter((t) => t.status !== 'DONE')
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(TIMER_DURATIONS[timerMode] * 60);
            }}
            aria-label="Reset timer"
            className="min-h-[42px] min-w-[42px] flex items-center justify-center border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-md cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCompleteNow}
            aria-label="Log completed session"
            className="min-h-[42px] px-3 border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
          >
            Log
          </button>
        </div>

        {sessions.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs font-medium text-slate-500 mb-2">Recent sessions</div>
            <ul className="space-y-1.5">
              {sessions.slice(0, 4).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-700 truncate">{s.taskTitle}</span>
                  <span className="font-mono tabular-nums text-slate-500 shrink-0">
                    {s.durationMinutes}m
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
