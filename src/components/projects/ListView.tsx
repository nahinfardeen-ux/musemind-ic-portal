'use client';
import { Task, TaskStatus } from '@/lib/types';
import { useApp, useShowToast } from '@/lib/store';
import { ChevronDown, ChevronRight, ArrowUpDown, Check } from 'lucide-react';
import { PriorityBadge, CategoryBadge, StatusBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { cn, formatDate, isOverdue, getStatusColors } from '@/lib/utils';
import { teamMembers } from '@/lib/data';
import { useState } from 'react';

interface ListViewProps {
  tasks: Task[];
}

type GroupBy = 'status' | 'priority' | 'category';
type SortKey = 'title' | 'dueDate' | 'priority' | 'status';
type SortDir = 'asc' | 'desc';

const STATUS_ORDER: TaskStatus[] = ['TODO', 'SPRINT_BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

export function ListView({ tasks }: ListViewProps) {
  const { dispatch } = useApp();
  const showToast = useShowToast();
  const [groupBy, setGroupBy] = useState<GroupBy>('status');
  const [sortKey, setSortKey] = useState<SortKey>('dueDate');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['TODO', 'SPRINT_BACKLOG', 'IN_PROGRESS', 'IN_REVIEW']));
  const [editingHours, setEditingHours] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  }

  function toggleGroup(g: string) {
    setExpanded(prev => { const n = new Set(prev); if (n.has(g)) n.delete(g); else n.add(g); return n; });
  }

  function toggleRow(id: string) {
    setExpandedRows(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  }

  const sorted = [...tasks].sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'title') cmp = a.title.localeCompare(b.title);
    else if (sortKey === 'dueDate') cmp = (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1;
    else if (sortKey === 'priority') cmp = ['HIGH', 'MEDIUM', 'LOW'].indexOf(a.priority) - ['HIGH', 'MEDIUM', 'LOW'].indexOf(b.priority);
    else if (sortKey === 'status') cmp = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const groups: Record<string, Task[]> = {};
  sorted.forEach(t => {
    const key = groupBy === 'status' ? t.status : groupBy === 'priority' ? t.priority : t.category;
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  });

  const groupOrder = groupBy === 'status' ? STATUS_ORDER : Object.keys(groups);

  function SortButton({ label, col }: { label: string; col: SortKey }) {
    return (
      <button onClick={() => handleSort(col)} className="flex items-center gap-1 text-left group" aria-label={`Sort by ${label}`}>
        {label}
        <ArrowUpDown className={cn('w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity', sortKey === col && 'opacity-100 text-blue-500')} aria-hidden />
      </button>
    );
  }

  return (
    <div className="px-6 py-4">
      {/* Controls */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-xs text-gray-500">Group by:</span>
        {(['status', 'priority', 'category'] as GroupBy[]).map(g => (
          <button key={g} onClick={() => setGroupBy(g)} className={`text-xs px-2.5 py-1 rounded-lg capitalize border transition-colors ${groupBy === g ? 'bg-blue-50 border-blue-300 text-blue-700 font-medium' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
            {g}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <table className="w-full text-sm" role="grid" aria-label="Task list">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="w-6 px-3 py-2.5" />
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[35%]">
                <SortButton label="Task Name" col="title" />
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[12%]">Category</th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[12%]">
                <SortButton label="Status" col="status" />
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[10%]">
                <SortButton label="Priority" col="priority" />
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[10%]">
                <SortButton label="Due" col="dueDate" />
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[8%]">Est.</th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[8%]">Logged</th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 w-[5%]">Who</th>
            </tr>
          </thead>
          <tbody>
            {groupOrder.filter(g => groups[g]?.length).map(groupKey => (
              <>
                {/* Group header */}
                <tr key={`group-${groupKey}`} className="bg-gray-50/80 border-b border-gray-100">
                  <td colSpan={9} className="px-3 py-1.5">
                    <button onClick={() => toggleGroup(groupKey)} className="flex items-center gap-2 text-left" aria-expanded={expanded.has(groupKey)}>
                      {expanded.has(groupKey) ? <ChevronDown className="w-3.5 h-3.5 text-gray-400" /> : <ChevronRight className="w-3.5 h-3.5 text-gray-400" />}
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        {groupBy === 'status' ? getStatusColors(groupKey as TaskStatus).text : groupKey}
                      </span>
                      <span className="text-xs text-gray-400">({groups[groupKey].length})</span>
                    </button>
                  </td>
                </tr>

                {expanded.has(groupKey) && groups[groupKey].map(task => (
                  <>
                    <TaskRow
                      key={task.id}
                      task={task}
                      editingHours={editingHours}
                      setEditingHours={setEditingHours}
                      expanded={expandedRows.has(task.id)}
                      onToggleExpand={() => toggleRow(task.id)}
                      dispatch={dispatch}
                      showToast={showToast}
                    />
                    {expandedRows.has(task.id) && task.subtasks.map(st => (
                      <tr key={st.id} className="border-b border-gray-50 bg-gray-50/30">
                        <td className="w-6" />
                        <td className="px-3 py-2 pl-10 text-xs text-gray-500 flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={st.completed}
                            onChange={() => dispatch({ type: 'TOGGLE_SUBTASK', taskId: task.id, subtaskId: st.id })}
                            className="w-3.5 h-3.5 accent-blue-600"
                            aria-label={st.title}
                          />
                          <span className={st.completed ? 'line-through text-gray-400' : ''}>{st.title}</span>
                        </td>
                        <td colSpan={7} />
                      </tr>
                    ))}
                  </>
                ))}
              </>
            ))}
          </tbody>
        </table>

        {tasks.length === 0 && (
          <div className="flex items-center justify-center py-16">
            <p className="text-sm text-gray-400">No tasks in this view.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TaskRow({ task, editingHours, setEditingHours, expanded, onToggleExpand, dispatch, showToast }: {
  task: Task;
  editingHours: string | null;
  setEditingHours: (id: string | null) => void;
  expanded: boolean;
  onToggleExpand: () => void;
  dispatch: ReturnType<typeof useApp>['dispatch'];
  showToast: (msg: string) => void;
}) {
  const assignee = teamMembers.find(m => m.id === task.assigneeId);
  const taskOverdue = isOverdue(task.dueDate);
  const [logValue, setLogValue] = useState(task.loggedHours > 0 ? String(task.loggedHours) : '');

  function saveLog() {
    const h = parseFloat(logValue);
    if (!isNaN(h) && h >= 0) {
      dispatch({ type: 'LOG_HOURS', taskId: task.id, hours: h });
      showToast(`Logged ${h}h`);
    }
    setEditingHours(null);
  }

  return (
    <tr
      className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer"
      onClick={() => dispatch({ type: 'OPEN_PANEL', taskId: task.id })}
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') dispatch({ type: 'OPEN_PANEL', taskId: task.id }); }}
      role="row"
      aria-label={`Task: ${task.title}`}
    >
      <td className="w-6 px-3 py-2.5" onClick={e => e.stopPropagation()}>
        {task.subtasks.length > 0 ? (
          <button onClick={onToggleExpand} className="p-0.5 text-gray-400 hover:text-gray-600" aria-label={expanded ? 'Collapse subtasks' : 'Expand subtasks'} aria-expanded={expanded}>
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ) : <div className="w-4" />}
      </td>
      <td className="px-3 py-2.5 text-sm font-medium text-gray-800 max-w-0">
        <span className="truncate block">{task.title}</span>
        {task.subtasks.length > 0 && (
          <span className="text-xs text-gray-400">{task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} subtasks</span>
        )}
      </td>
      <td className="px-3 py-2.5"><CategoryBadge category={task.category} /></td>
      <td className="px-3 py-2.5"><StatusBadge status={task.status} /></td>
      <td className="px-3 py-2.5"><PriorityBadge priority={task.priority} /></td>
      <td className="px-3 py-2.5">
        <span className={cn('text-xs', taskOverdue ? 'text-red-500 font-medium' : 'text-gray-500')}>
          {task.dueDate ? formatDate(task.dueDate) : '—'}
        </span>
      </td>
      <td className="px-3 py-2.5 text-xs text-gray-500">{task.estimatedHours}h</td>
      <td className="px-3 py-2.5" onClick={e => e.stopPropagation()}>
        {editingHours === task.id ? (
          <input
            type="number"
            value={logValue}
            onChange={e => setLogValue(e.target.value)}
            onBlur={saveLog}
            onKeyDown={e => { if (e.key === 'Enter') saveLog(); if (e.key === 'Escape') setEditingHours(null); }}
            className="w-16 text-xs border border-blue-400 rounded px-1.5 py-0.5 focus:outline-none"
            step="0.5"
            min="0"
            autoFocus
            aria-label="Log hours"
          />
        ) : (
          <button
            onClick={() => setEditingHours(task.id)}
            className={cn('text-xs px-1.5 py-0.5 rounded border transition-colors', task.loggedHours > 0 ? 'border-gray-200 text-gray-700' : 'border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500')}
            aria-label={task.loggedHours > 0 ? `Edit: ${task.loggedHours}h logged` : 'Log hours'}
          >
            {task.loggedHours > 0 ? `${task.loggedHours}h` : '__ h'}
          </button>
        )}
      </td>
      <td className="px-3 py-2.5">
        {assignee && <Avatar member={assignee} size="sm" />}
      </td>
    </tr>
  );
}
