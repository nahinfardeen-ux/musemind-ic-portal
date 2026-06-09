'use client';
import { Task, TaskStatus } from '@/lib/types';
import { useApp, useShowToast } from '@/lib/store';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Plus, MoreHorizontal, ChevronDown } from 'lucide-react';
import { Calendar, Play, Pause } from 'lucide-react';
import { PriorityBadge, CategoryBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cn, formatDate, isOverdue, getStatusColors } from '@/lib/utils';
import { teamMembers } from '@/lib/data';
import { useState } from 'react';

interface KanbanBoardProps {
  tasks: Task[];
  showAll: boolean;
}

const COLUMNS: { id: TaskStatus; label: string; accent?: string }[] = [
  { id: 'TODO', label: 'To Do' },
  { id: 'SPRINT_BACKLOG', label: 'Sprint Backlog' },
  { id: 'IN_PROGRESS', label: 'In Progress', accent: 'bg-blue-50/60' },
  { id: 'IN_REVIEW', label: 'In Review', accent: 'bg-yellow-50/40' },
  { id: 'DONE', label: 'Done', accent: 'bg-green-50/30' },
];

export function KanbanBoard({ tasks }: KanbanBoardProps) {
  const { state, dispatch } = useApp();
  const showToast = useShowToast();
  const [collapsed, setCollapsed] = useState<Set<TaskStatus>>(new Set(['DONE']));

  function handleDragEnd(result: DropResult) {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId as TaskStatus;
    const taskId = result.draggableId;
    dispatch({ type: 'UPDATE_STATUS', taskId, status: newStatus });
    showToast(`Task moved to ${getStatusColors(newStatus).text}`);
  }

  function toggleCollapse(colId: TaskStatus) {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(colId)) next.delete(colId);
      else next.add(colId);
      return next;
    });
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4 min-h-[500px] px-6 py-4">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.id);
          const isCollapsed = collapsed.has(col.id);
          return (
            <div key={col.id} className={cn('flex-shrink-0 rounded-xl flex flex-col', col.accent || 'bg-gray-50/50', isCollapsed ? 'w-12' : 'w-64')}>
              {/* Column header */}
              <div className={cn('flex items-center px-3 py-2.5 rounded-t-xl', isCollapsed ? 'flex-col gap-1' : 'gap-2')}>
                {isCollapsed ? (
                  <>
                    <button onClick={() => toggleCollapse(col.id)} className="text-gray-500 hover:text-gray-700 p-0.5" aria-label={`Expand ${col.label}`}>
                      <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
                    </button>
                    <span className="text-xs font-semibold text-gray-500 writing-mode-vertical" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}>{col.label}</span>
                    <span className="text-xs font-bold text-gray-400">{colTasks.length}</span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-semibold text-gray-600 flex-1">{col.label}</span>
                    <span className="text-xs font-bold text-gray-400 bg-white px-1.5 py-0.5 rounded-full border border-gray-100">{colTasks.length}</span>
                    <button className="p-0.5 text-gray-400 hover:text-gray-600" aria-label={`${col.label} options`}>
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => toggleCollapse(col.id)} className="p-0.5 text-gray-400 hover:text-gray-600" aria-label={`Collapse ${col.label}`}>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>

              {!isCollapsed && (
                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={cn('flex-1 px-2 pb-2 space-y-2 min-h-[120px] transition-colors rounded-b-xl', snapshot.isDraggingOver && 'bg-blue-50/80')}
                    >
                      {colTasks.length === 0 && !snapshot.isDraggingOver && (
                        <div className="flex items-center justify-center h-20 border-2 border-dashed border-gray-200 rounded-xl">
                          <p className="text-xs text-gray-400 text-center px-2">No tasks. Drag one here or add new.</p>
                        </div>
                      )}
                      {colTasks.map((task, idx) => (
                        <Draggable key={task.id} draggableId={task.id} index={idx}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={snapshot.isDragging ? 'dragging' : ''}
                            >
                              <KanbanCard task={task} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      <button className="w-full flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 py-1.5 px-2 rounded-lg hover:bg-white/80 transition-colors">
                        <Plus className="w-3.5 h-3.5" /> Add task
                      </button>
                    </div>
                  )}
                </Droppable>
              )}
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}

function KanbanCard({ task }: { task: Task }) {
  const { state, dispatch } = useApp();
  const isTimerRunning = state.timer.taskId === task.id && state.timer.running;
  const completedSubs = task.subtasks.filter(s => s.completed).length;
  const taskOverdue = isOverdue(task.dueDate);
  const assignee = teamMembers.find(m => m.id === task.assigneeId);

  return (
    <div
      className={cn('bg-white rounded-xl border border-gray-100 p-3 cursor-pointer hover:shadow-md hover:border-gray-200 transition-all duration-150', taskOverdue && 'border-l-4 border-l-red-400')}
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
      onClick={() => dispatch({ type: 'OPEN_PANEL', taskId: task.id })}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') dispatch({ type: 'OPEN_PANEL', taskId: task.id }); }}
      aria-label={`Task: ${task.title}`}
    >
      <div className="flex items-start justify-between gap-1 mb-1.5">
        <CategoryBadge category={task.category} />
        <PriorityBadge priority={task.priority} />
      </div>
      <p className="text-sm font-semibold text-gray-900 leading-snug mb-2 line-clamp-2">{task.title}</p>

      {task.subtasks.length > 0 && (
        <div className="mb-2">
          <ProgressBar value={(completedSubs / task.subtasks.length) * 100} height="h-0.5" />
          <span className="text-xs text-gray-400">{completedSubs}/{task.subtasks.length} subtasks</span>
        </div>
      )}

      <div className="flex items-center justify-between mt-2">
        {task.dueDate && (
          <span className={cn('flex items-center gap-1 text-xs', taskOverdue ? 'text-red-500' : 'text-gray-400')}>
            <Calendar className="w-3 h-3" aria-hidden />
            {formatDate(task.dueDate)}
          </span>
        )}
        <div className="flex items-center gap-1.5 ml-auto">
          <button
            onClick={e => { e.stopPropagation(); dispatch({ type: isTimerRunning ? 'TIMER_PAUSE' : 'TIMER_START', taskId: task.id }); }}
            className={cn('p-1 rounded-full', isTimerRunning ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400 hover:bg-gray-200')}
            aria-label={isTimerRunning ? 'Pause timer' : 'Start timer'}
          >
            {isTimerRunning ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
          </button>
          {assignee && <Avatar member={assignee} size="sm" />}
        </div>
      </div>
    </div>
  );
}
