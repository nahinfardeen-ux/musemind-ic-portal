'use client';
import { useApp, useShowToast } from '@/lib/store';
import { TaskCard } from '@/components/tasks/TaskCard';
import { SkeletonTaskCard } from '@/components/ui/SkeletonCard';
import { groupTasksByTime } from '@/lib/utils';
import { Filter, MoreHorizontal, ChevronDown, ChevronRight, CheckCircle, AlertTriangle, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { Priority, TaskStatus } from '@/lib/types';

type FilterProject = 'all' | string;
type FilterStatus = 'all' | TaskStatus;
type FilterPriority = 'all' | Priority;

function SectionHeader({ label, count, color, expanded, onToggle }: { label: string; count: number; color?: string; expanded: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 w-full py-1.5 text-left group"
      aria-expanded={expanded}
    >
      {expanded ? <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />}
      <span className={`text-xs font-semibold uppercase tracking-wide ${color || 'text-gray-500'}`}>{label}</span>
      <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${color === 'text-red-500' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>{count}</span>
      <div className="flex-1 h-px bg-gray-100 ml-2" />
    </button>
  );
}

function EmptyMyTasks() {
  return (
    <div className="flex flex-col items-center justify-center py-20 fade-in">
      <div className="w-24 h-24 mb-6 text-gray-200">
        <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="2" />
          <path d="M32 48h32M48 32v32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="48" cy="48" r="12" stroke="currentColor" strokeWidth="2" />
          <path d="M28 28l8 8M68 28l-8 8M28 68l8-8M68 68l-8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">You&apos;re all clear!</h3>
      <p className="text-sm text-gray-500 text-center max-w-xs">No tasks assigned right now. Enjoy the breathing room — or check in with your PM.</p>
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <AlertTriangle className="w-12 h-12 text-red-300 mb-4" />
      <h3 className="text-base font-semibold text-gray-700 mb-1">Something went wrong</h3>
      <p className="text-sm text-gray-400 mb-4">Could not load your tasks right now.</p>
      <button onClick={onRetry} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
        <RefreshCw className="w-4 h-4" /> Retry
      </button>
    </div>
  );
}

export default function MyTasksPage() {
  const { state, dispatch } = useApp();
  const showToast = useShowToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterProject, setFilterProject] = useState<FilterProject>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterPriority, setFilterPriority] = useState<FilterPriority>('all');
  const [expanded, setExpanded] = useState({ overdue: true, today: true, thisWeek: false, upcoming: false, noDueDate: false });

  const myTasks = state.tasks.filter(t => t.assigneeId === 'u1');
  const filtered = myTasks.filter(t => {
    if (filterProject !== 'all' && t.projectId !== filterProject) return false;
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    return true;
  });

  const groups = groupTasksByTime(filtered);
  const totalActive = groups.overdue.length + groups.today.length + groups.thisWeek.length + groups.upcoming.length + groups.noDueDate.length;
  const projectIds = [...new Set(myTasks.map(t => t.projectId))];
  const eodTasks = myTasks.filter(t => (t.status === 'IN_PROGRESS' || t.status === 'TODO') && t.loggedHours === 0);

  const toggle = (key: keyof typeof expanded) => setExpanded(p => ({ ...p, [key]: !p[key] }));

  if (loading) return (
    <div className="p-6 space-y-4">
      <div className="h-7 w-32 skeleton rounded mb-6" />
      {[...Array(3)].map((_, i) => <SkeletonTaskCard key={i} />)}
    </div>
  );

  if (error) return <div className="p-6"><ErrorState onRetry={() => setError(false)} /></div>;

  return (
    <div className="min-h-full">
      {/* EOD Nudge banner */}
      {state.eodNudge.visible && eodTasks.length > 0 && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-4 fade-in">
          <div className="max-w-2xl">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <span className="text-xl flex-shrink-0" aria-hidden>⏰</span>
                <div>
                  <p className="text-sm font-semibold text-amber-900">Don&apos;t forget to log your hours</p>
                  <p className="text-xs text-amber-700 mt-0.5">You worked on {eodTasks.length} task{eodTasks.length > 1 ? 's' : ''} today with no hours logged:</p>
                  <div className="mt-3 space-y-2">
                    {eodTasks.slice(0, 3).map(t => (
                      <div key={t.id} className="flex items-center gap-3">
                        <span className="text-xs text-amber-800 w-48 truncate">{t.title} ({t.projectName})</span>
                        <input
                          type="number"
                          placeholder="___ h"
                          step="0.5"
                          min="0"
                          className="w-20 text-xs border border-amber-300 rounded px-2 py-1 bg-white focus:outline-none focus:border-amber-500"
                          aria-label={`Log hours for ${t.title}`}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              const h = parseFloat((e.target as HTMLInputElement).value);
                              if (!isNaN(h)) dispatch({ type: 'LOG_HOURS', taskId: t.id, hours: h });
                            }
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => { dispatch({ type: 'DISMISS_EOD_NUDGE' }); showToast('Hours logged for all tasks'); }} className="px-3 py-1.5 bg-amber-600 text-white text-xs font-medium rounded-lg hover:bg-amber-700">Log All</button>
                    <button onClick={() => dispatch({ type: 'DISMISS_EOD_NUDGE' })} className="px-3 py-1.5 border border-amber-300 text-amber-700 text-xs font-medium rounded-lg hover:bg-amber-100">Remind Later</button>
                  </div>
                </div>
              </div>
              <button onClick={() => dispatch({ type: 'DISMISS_EOD_NUDGE' })} className="text-amber-400 hover:text-amber-600 p-1" aria-label="Dismiss reminder">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="px-6 py-5">
        {/* Page header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-gray-900">My Tasks</h1>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
                aria-label="Filter tasks"
                aria-expanded={filterOpen}
              >
                <Filter className="w-3.5 h-3.5" /> Filter
                {(filterProject !== 'all' || filterStatus !== 'all' || filterPriority !== 'all') && (
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" aria-label="Active filters" />
                )}
              </button>
              {filterOpen && (
                <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-gray-100 rounded-xl shadow-lg z-20 p-3 space-y-3 fade-in" role="dialog" aria-label="Task filters">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1.5">By Project</p>
                    {(['all', ...projectIds] as const).map(p => (
                      <button key={p} onClick={() => setFilterProject(p)} className={`block w-full text-left text-xs px-2 py-1 rounded-lg capitalize ${filterProject === p ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        {p === 'all' ? 'All Projects' : state.projects.find(pr => pr.id === p)?.name || p}
                      </button>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1.5">By Status</p>
                    {(['all', 'TODO', 'IN_PROGRESS', 'IN_REVIEW'] as const).map(s => (
                      <button key={s} onClick={() => setFilterStatus(s)} className={`block w-full text-left text-xs px-2 py-1 rounded-lg ${filterStatus === s ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        {s === 'all' ? 'All Statuses' : s === 'TODO' ? 'To Do' : s === 'IN_PROGRESS' ? 'In Progress' : 'In Review'}
                      </button>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1.5">By Priority</p>
                    {(['all', 'HIGH', 'MEDIUM', 'LOW'] as const).map(p => (
                      <button key={p} onClick={() => setFilterPriority(p)} className={`block w-full text-left text-xs px-2 py-1 rounded-lg capitalize ${filterPriority === p ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        {p === 'all' ? 'All Priorities' : p}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50" aria-label="More options">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {totalActive === 0 ? <EmptyMyTasks /> : (
          <div className="space-y-6 max-w-2xl">
            {/* Overdue */}
            {groups.overdue.length > 0 && (
              <div>
                <SectionHeader label="Overdue" count={groups.overdue.length} color="text-red-500" expanded={expanded.overdue} onToggle={() => toggle('overdue')} />
                {expanded.overdue && (
                  <div className="mt-2 space-y-2">
                    {groups.overdue.map(t => <TaskCard key={t.id} task={t} overdue />)}
                  </div>
                )}
              </div>
            )}

            {/* Today */}
            {groups.today.length > 0 && (
              <div>
                <SectionHeader label="Today" count={groups.today.length} expanded={expanded.today} onToggle={() => toggle('today')} />
                {expanded.today && (
                  <div className="mt-2 space-y-2">
                    {groups.today.map(t => <TaskCard key={t.id} task={t} />)}
                  </div>
                )}
              </div>
            )}

            {/* This week */}
            {groups.thisWeek.length > 0 && (
              <div>
                <SectionHeader label="This Week" count={groups.thisWeek.length} expanded={expanded.thisWeek} onToggle={() => toggle('thisWeek')} />
                {expanded.thisWeek && (
                  <div className="mt-2 space-y-2">
                    {groups.thisWeek.map(t => <TaskCard key={t.id} task={t} />)}
                  </div>
                )}
              </div>
            )}

            {/* Upcoming */}
            {groups.upcoming.length > 0 && (
              <div>
                <SectionHeader label="Upcoming" count={groups.upcoming.length} expanded={expanded.upcoming} onToggle={() => toggle('upcoming')} />
                {expanded.upcoming && (
                  <div className="mt-2 space-y-2">
                    {groups.upcoming.map(t => <TaskCard key={t.id} task={t} />)}
                  </div>
                )}
              </div>
            )}

            {/* No due date */}
            {groups.noDueDate.length > 0 && (
              <div>
                <SectionHeader label="No Due Date" count={groups.noDueDate.length} color="text-gray-400" expanded={expanded.noDueDate} onToggle={() => toggle('noDueDate')} />
                {expanded.noDueDate && (
                  <div className="mt-2 space-y-2">
                    {groups.noDueDate.map(t => <TaskCard key={t.id} task={t} />)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
