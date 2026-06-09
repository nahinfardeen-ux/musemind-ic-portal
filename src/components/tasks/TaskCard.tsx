'use client';
import { Task, TaskStatus } from '@/lib/types';
import { useApp, useShowToast } from '@/lib/store';
import { Calendar, Play, Pause, ChevronDown, Check } from 'lucide-react';
import { PriorityBadge, CategoryBadge, StatusDot } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cn, formatDate, isOverdue, getStatusColors, formatElapsed } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';

interface TaskCardProps {
  task: Task;
  overdue?: boolean;
}

const statusOptions: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

export function TaskCard({ task, overdue = false }: TaskCardProps) {
  const { state, dispatch } = useApp();
  const showToast = useShowToast();
  const [logEditing, setLogEditing] = useState(false);
  const [logValue, setLogValue] = useState(task.loggedHours > 0 ? String(task.loggedHours) : '');
  const [statusOpen, setStatusOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const logRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const isTimerRunning = state.timer.taskId === task.id && state.timer.running;
  const isTimerOnThis = state.timer.taskId === task.id;
  const elapsed = isTimerOnThis ? state.timer.elapsed : 0;

  const taskOverdue = overdue || isOverdue(task.dueDate);
  const completedSubs = task.subtasks.filter(s => s.completed).length;

  useEffect(() => {
    if (logEditing) logRef.current?.focus();
  }, [logEditing]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) setStatusOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function saveLog() {
    const h = parseFloat(logValue);
    if (!isNaN(h) && h >= 0) {
      dispatch({ type: 'LOG_HOURS', taskId: task.id, hours: h });
      setSaved(true);
      showToast(`Logged ${h}h`);
      setTimeout(() => setSaved(false), 2000);
    }
    setLogEditing(false);
  }

  function handleTimer() {
    if (isTimerRunning) {
      dispatch({ type: 'TIMER_PAUSE' });
    } else {
      if (state.timer.taskId && state.timer.taskId !== task.id) {
        dispatch({ type: 'TIMER_PAUSE' });
      }
      dispatch({ type: 'TIMER_START', taskId: task.id });
    }
  }

  function handleStatusChange(s: TaskStatus) {
    dispatch({ type: 'UPDATE_STATUS', taskId: task.id, status: s });
    setStatusOpen(false);
    if (s === 'DONE' && task.loggedHours === 0) {
      showToast('Log your hours before closing?', 'info');
    } else {
      showToast('Status updated');
    }
  }

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-gray-100 p-3.5 cursor-pointer transition-all duration-150 hover:shadow-md hover:border-gray-200 fade-in',
        taskOverdue && 'border-l-4 border-l-red-400',
      )}
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, input, [role="option"]')) return;
        dispatch({ type: 'OPEN_PANEL', taskId: task.id });
      }}
      role="article"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') dispatch({ type: 'OPEN_PANEL', taskId: task.id }); }}
      aria-label={`Task: ${task.title}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <CategoryBadge category={task.category} />
          <span className="text-xs text-gray-500 font-medium">{task.projectName}</span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <PriorityBadge priority={task.priority} />
          <div ref={statusRef} className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setStatusOpen(!statusOpen); }}
              className="p-0.5 rounded hover:bg-gray-100 transition-colors"
              aria-label={`Status: ${getStatusColors(task.status).text}. Click to change.`}
              aria-haspopup="listbox"
              aria-expanded={statusOpen}
            >
              <StatusDot status={task.status} />
            </button>
            {statusOpen && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1 z-30 w-36 fade-in" role="listbox">
                {statusOptions.map(s => {
                  const { badge, text } = getStatusColors(s);
                  return (
                    <button
                      key={s}
                      onClick={(e) => { e.stopPropagation(); handleStatusChange(s); }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 text-left"
                      role="option"
                      aria-selected={task.status === s}
                    >
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${badge}`}>{text}</span>
                      {task.status === s && <Check className="w-3 h-3 text-blue-500 ml-auto" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task title */}
      <p className="text-sm font-semibold text-gray-900 leading-snug mb-2 line-clamp-2">{task.title}</p>

      {/* Subtasks */}
      {task.subtasks.length > 0 && (
        <div className="mb-2.5">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>{completedSubs}/{task.subtasks.length} subtasks</span>
          </div>
          <ProgressBar value={(completedSubs / task.subtasks.length) * 100} height="h-1" />
        </div>
      )}

      {/* Bottom row */}
      <div className="flex items-center gap-3">
        {/* Due date */}
        {task.dueDate && (
          <span className={cn('flex items-center gap-1 text-xs', taskOverdue ? 'text-red-500 font-medium' : 'text-gray-400')}>
            <Calendar className="w-3.5 h-3.5" aria-hidden />
            <span aria-label={`Due ${formatDate(task.dueDate)}`}>{formatDate(task.dueDate)}</span>
            {taskOverdue && <span className="sr-only">(Overdue)</span>}
          </span>
        )}

        {/* Est hours */}
        <span className="text-xs text-gray-400 flex-shrink-0" aria-label={`Estimated: ${task.estimatedHours} hours`}>
          Est: {task.estimatedHours}h
        </span>

        {/* Log hours */}
        <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
          <span className="text-xs text-gray-400">Log:</span>
          {logEditing ? (
            <input
              ref={logRef}
              type="number"
              value={logValue}
              onChange={e => setLogValue(e.target.value)}
              onBlur={saveLog}
              onKeyDown={e => { if (e.key === 'Enter') saveLog(); if (e.key === 'Escape') { setLogEditing(false); } }}
              className="w-14 text-xs border border-blue-400 rounded px-1.5 py-0.5 focus:outline-none"
              step="0.5"
              min="0"
              aria-label="Enter logged hours"
            />
          ) : (
            <button
              onClick={() => setLogEditing(true)}
              className={cn('text-xs px-1.5 py-0.5 rounded border transition-all', saved ? 'border-green-400 bg-green-50 text-green-700' : 'border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500')}
              aria-label={task.loggedHours > 0 ? `Edit logged hours: ${task.loggedHours}h` : 'Log hours'}
            >
              {saved ? <><Check className="w-3 h-3 inline" /> Saved</> : task.loggedHours > 0 ? `${task.loggedHours}h` : '__ h'}
            </button>
          )}
        </div>

        {/* Timer */}
        <div className="ml-auto flex items-center gap-1.5 flex-shrink-0" onClick={e => e.stopPropagation()}>
          {isTimerOnThis && !isTimerRunning && (
            <span className="text-xs font-mono text-gray-400">{formatElapsed(elapsed)}</span>
          )}
          <button
            onClick={handleTimer}
            className={cn('w-7 h-7 rounded-full flex items-center justify-center transition-colors', isTimerRunning ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700')}
            aria-label={isTimerRunning ? 'Pause timer' : 'Start timer'}
          >
            {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </div>
  );
}
