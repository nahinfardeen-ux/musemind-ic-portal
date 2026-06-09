'use client';
import { useApp, useShowToast } from '@/lib/store';
import { Task, TaskStatus } from '@/lib/types';
import { X, Link2, Copy, MoreHorizontal, ExternalLink, Calendar, Clock, Paperclip, MessageSquare, ChevronDown, Plus, Check } from 'lucide-react';
import { PriorityBadge, CategoryBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { teamMembers } from '@/lib/data';
import { formatDate, formatDateTime, getStatusColors } from '@/lib/utils';
import { useState, useRef } from 'react';

const statusOptions: TaskStatus[] = ['TODO', 'SPRINT_BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

export function TaskDetailPanel() {
  const { state, dispatch } = useApp();
  const showToast = useShowToast();
  const { sidePanel, tasks } = state;

  if (!sidePanel.open || !sidePanel.taskId) return null;

  const task = tasks.find(t => t.id === sidePanel.taskId);
  if (!task) return null;

  return (
    <div
      className="fixed right-0 top-0 h-full w-96 bg-white border-l border-gray-100 shadow-2xl z-40 flex flex-col slide-in-right"
      role="dialog"
      aria-label={`Task detail: ${task.title}`}
      aria-modal="true"
    >
      <PanelContent task={task} dispatch={dispatch} showToast={showToast} />
    </div>
  );
}

function PanelContent({ task, dispatch, showToast }: { task: Task; dispatch: ReturnType<typeof useApp>['dispatch']; showToast: ReturnType<typeof useShowToast> }) {
  const [commentText, setCommentText] = useState('');
  const [logHours, setLogHours] = useState(task.loggedHours > 0 ? String(task.loggedHours) : '');
  const [statusOpen, setStatusOpen] = useState(false);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  const assignee = teamMembers.find(m => m.id === task.assigneeId);
  const completedSubtasks = task.subtasks.filter(s => s.completed).length;
  const subtaskPct = task.subtasks.length > 0 ? (completedSubtasks / task.subtasks.length) * 100 : 0;
  const timePct = task.estimatedHours > 0 ? Math.min(100, (task.loggedHours / task.estimatedHours) * 100) : 0;

  function handleLogHours() {
    const h = parseFloat(logHours);
    if (isNaN(h) || h < 0) return;
    dispatch({ type: 'LOG_HOURS', taskId: task.id, hours: h });
    showToast(`Logged ${h}h on "${task.title}"`);
  }

  function handleStatusChange(s: TaskStatus) {
    dispatch({ type: 'UPDATE_STATUS', taskId: task.id, status: s });
    setStatusOpen(false);
    if (s === 'DONE' && task.loggedHours === 0) {
      showToast('Hours not yet logged — consider logging before closing', 'info');
    } else {
      showToast('Status updated');
    }
  }

  function submitComment() {
    if (!commentText.trim()) return;
    dispatch({ type: 'ADD_COMMENT', taskId: task.id, content: commentText.trim() });
    setCommentText('');
    showToast('Comment added');
  }

  const { badge, text: statusText } = getStatusColors(task.status);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => { dispatch({ type: 'UPDATE_STATUS', taskId: task.id, status: 'DONE' }); showToast(`"${task.title}" marked as completed`); dispatch({ type: 'CLOSE_PANEL' }); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-colors"
            aria-label="Mark as completed"
          >
            <Check className="w-3.5 h-3.5" /> Mark complete
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600" aria-label="Copy task link" onClick={() => showToast('Link copied!')}>
            <Link2 className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600" aria-label="Duplicate task" onClick={() => showToast('Task duplicated')}>
            <Copy className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600" aria-label="More options">
            <MoreHorizontal className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600" aria-label="Open full page">
            <ExternalLink className="w-4 h-4" />
          </button>
          <button
            onClick={() => dispatch({ type: 'CLOSE_PANEL' })}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 ml-1"
            aria-label="Close task detail"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body — scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-4 space-y-5">
          {/* Category + Title */}
          <div>
            <CategoryBadge category={task.category} />
            <h1 className="text-base font-bold text-gray-900 mt-2 leading-snug">{task.title}</h1>
            <p className="text-xs text-gray-400 mt-1">Created by {task.createdBy} · {formatDateTime(task.createdAt)}</p>
          </div>

          <div className="border-t border-gray-100" />

          {/* Fields */}
          <div className="space-y-3">
            {/* Assignee */}
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-500 w-24 flex-shrink-0">Assignee</span>
              <div className="flex items-center gap-2">
                {assignee && <><Avatar member={assignee} size="sm" /><span className="text-xs text-gray-800">{assignee.name}</span></>}
              </div>
            </div>

            {/* Due date */}
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-500 w-24 flex-shrink-0">Due Date</span>
              <span className="flex items-center gap-1 text-xs text-gray-700">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                {task.dueDate ? formatDate(task.dueDate) : '—'}
              </span>
            </div>

            {/* Hours */}
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-500 w-24 flex-shrink-0">Hours</span>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-0.5">Estimated</p>
                  <p className="text-sm font-semibold text-gray-800">{task.estimatedHours}h</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-0.5">Logged</p>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={logHours}
                      onChange={e => setLogHours(e.target.value)}
                      onBlur={handleLogHours}
                      onKeyDown={e => e.key === 'Enter' && handleLogHours()}
                      className="w-16 text-sm font-semibold text-gray-800 border border-gray-200 rounded px-1.5 py-0.5 focus:outline-none focus:border-blue-500"
                      step="0.5"
                      min="0"
                      placeholder="—"
                      aria-label="Log actual hours"
                    />
                    <Clock className="w-3 h-3 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Priority */}
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-500 w-24 flex-shrink-0">Priority</span>
              <PriorityBadge priority={task.priority} />
            </div>

            {/* Label */}
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-500 w-24 flex-shrink-0">Label</span>
              <CategoryBadge category={task.category} />
            </div>

            {/* Status */}
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-500 w-24 flex-shrink-0">Status</span>
              <div className="relative">
                <button
                  onClick={() => setStatusOpen(!statusOpen)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${badge} hover:opacity-80 transition-opacity`}
                  aria-haspopup="listbox"
                  aria-expanded={statusOpen}
                >
                  {statusText} <ChevronDown className="w-3 h-3" aria-hidden />
                </button>
                {statusOpen && (
                  <div className="absolute left-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1 z-50 w-36 fade-in" role="listbox">
                    {statusOptions.map(s => {
                      const { badge: b, text: t } = getStatusColors(s);
                      return (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(s)}
                          className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 text-left"
                          role="option"
                          aria-selected={task.status === s}
                        >
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${b}`}>{t}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Project */}
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-500 w-24 flex-shrink-0">Project</span>
              <span className="text-xs font-medium text-blue-600">{task.projectName}</span>
            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">Description</p>
            <p className="text-sm text-gray-600 leading-relaxed">{task.description || 'No description added.'}</p>
          </div>

          <div className="border-t border-gray-100" />

          {/* Subtasks */}
          {task.subtasks.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-gray-600">Subtasks ({completedSubtasks}/{task.subtasks.length})</p>
              </div>
              <ProgressBar value={subtaskPct} className="mb-3" />
              <div className="space-y-2">
                {task.subtasks.map(st => (
                  <label key={st.id} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={st.completed}
                      onChange={() => dispatch({ type: 'TOGGLE_SUBTASK', taskId: task.id, subtaskId: st.id })}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 accent-blue-600"
                      aria-label={st.title}
                    />
                    <span className={`text-sm ${st.completed ? 'line-through text-gray-400' : 'text-gray-700'} group-hover:text-gray-900 transition-colors`}>
                      {st.title}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {task.subtasks.length > 0 && <div className="border-t border-gray-100" />}

          {/* Time log history */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">Time Log History</p>
            {task.timeEntries.length === 0 ? (
              <p className="text-xs text-gray-400">No hours logged yet. Start the timer or log manually.</p>
            ) : (
              <>
                <div className="space-y-1 mb-3">
                  {task.timeEntries.map(te => (
                    <div key={te.id} className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">{formatDate(te.date)} — <span className="text-gray-700 font-medium">{te.hours}h</span> ({te.userName})</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Total: {task.loggedHours}h / {task.estimatedHours}h estimated</span>
                  <span className="font-medium">{Math.round(timePct)}%</span>
                </div>
                <ProgressBar value={timePct} color={timePct > 100 ? 'bg-red-500' : 'bg-blue-500'} />
              </>
            )}
          </div>

          <div className="border-t border-gray-100" />

          {/* Attachments */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">Attachments</p>
            <div className="flex gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-xs text-gray-500 hover:bg-gray-50 hover:border-gray-400">
                <Paperclip className="w-3.5 h-3.5" /> Attachment
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-xs text-gray-500 hover:bg-gray-50 hover:border-gray-400">
                <Link2 className="w-3.5 h-3.5" /> Link
              </button>
            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* Comments */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-3">Comments</p>
            <textarea
              ref={commentRef}
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submitComment(); }}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none"
              placeholder="Add a comment... (⌘+Enter to send)"
              rows={2}
              aria-label="Add comment"
            />
            {commentText && (
              <button
                onClick={submitComment}
                className="mt-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Send
              </button>
            )}

            {task.comments.length === 0 ? (
              <div className="flex items-center gap-2 py-4">
                <MessageSquare className="w-4 h-4 text-gray-300" />
                <p className="text-xs text-gray-400">No comments yet. Start the conversation.</p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {task.comments.map(c => {
                  const member = teamMembers.find(m => m.id === c.userId) || { name: c.userName, initials: c.userInitials, color: c.userColor, id: c.userId, avatar: '' };
                  return (
                    <div key={c.id} className="flex gap-2.5">
                      <Avatar member={member} size="sm" className="mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-semibold text-gray-800">{c.userName}</span>
                          <span className="text-xs text-gray-400">{formatDateTime(c.timestamp)}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{c.content}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pb-6" />
        </div>
      </div>
    </>
  );
}
