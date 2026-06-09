'use client';
import { Project, Task } from '@/lib/types';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Avatar } from '@/components/ui/Avatar';
import { ProjectStatusBadge, PriorityBadge } from '@/components/ui/Badge';
import { CheckCircle, Circle, Target } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface OverviewTabProps {
  project: Project;
  myTasks: Task[];
  allTasks: Task[];
}

export function OverviewTab({ project, myTasks, allTasks }: OverviewTabProps) {
  const completedMine = myTasks.filter(t => t.status === 'DONE').length;
  const inProgressMine = myTasks.filter(t => t.status === 'IN_PROGRESS').length;
  const todoMine = myTasks.filter(t => t.status === 'TODO' || t.status === 'SPRINT_BACKLOG').length;
  const loggedHours = myTasks.reduce((s, t) => s + t.loggedHours, 0);
  const estimatedHours = myTasks.reduce((s, t) => s + t.estimatedHours, 0);
  const hoursPct = estimatedHours > 0 ? Math.min(100, (loggedHours / estimatedHours) * 100) : 0;

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      {/* Project info */}
      <div className="bg-white rounded-xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Client</p>
            <p className="text-sm font-semibold text-gray-800">{project.client}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Status</p>
            <ProjectStatusBadge status={project.status} />
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Priority</p>
            <PriorityBadge priority={project.priority} />
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Timeline</p>
            <p className="text-sm text-gray-700">{formatDate(project.startDate)} – {formatDate(project.endDate)}</p>
          </div>
        </div>
      </div>

      {/* My summary */}
      <div className="bg-white rounded-xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2"><Target className="w-4 h-4 text-blue-500" /> My Summary</h3>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center bg-gray-50 rounded-lg p-3">
            <p className="text-2xl font-bold text-gray-900">{myTasks.length}</p>
            <p className="text-xs text-gray-500 mt-0.5">Assigned</p>
          </div>
          <div className="text-center bg-green-50 rounded-lg p-3">
            <p className="text-2xl font-bold text-green-600">{completedMine}</p>
            <p className="text-xs text-gray-500 mt-0.5">Completed</p>
          </div>
          <div className="text-center bg-blue-50 rounded-lg p-3">
            <p className="text-2xl font-bold text-blue-600">{inProgressMine}</p>
            <p className="text-xs text-gray-500 mt-0.5">In Progress</p>
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-gray-500">Hours logged: {loggedHours}h / {estimatedHours}h estimated</span>
            <span className="text-xs font-semibold text-gray-700">{Math.round(hoursPct)}%</span>
          </div>
          <ProgressBar value={hoursPct} />
        </div>
      </div>

      {/* Team */}
      <div className="bg-white rounded-xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Team</h3>
        <div className="flex flex-wrap gap-3">
          {project.teamMembers.map(m => (
            <div key={m.id} className="flex items-center gap-2">
              <Avatar member={m} size="sm" />
              <span className="text-sm text-gray-700">{m.name} {m.id === 'u1' && <span className="text-xs text-gray-400">(You)</span>}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Milestones */}
      <div className="bg-white rounded-xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Milestones</h3>
        <div className="space-y-3">
          {project.milestones.map(m => (
            <div key={m.id} className="flex items-center gap-3">
              {m.completed ? (
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              ) : m.current ? (
                <div className="w-5 h-5 rounded-full border-2 border-blue-500 bg-blue-100 flex-shrink-0" aria-label="Current milestone" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
              )}
              <div className="flex-1">
                <span className={`text-sm ${m.completed ? 'text-gray-400 line-through' : m.current ? 'text-blue-700 font-medium' : 'text-gray-600'}`}>
                  {m.title}
                </span>
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(m.date)}</span>
              {m.current && <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full font-medium">Current</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white rounded-xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {project.recentActivity.map(a => (
            <div key={a.id} className="flex items-start gap-2 text-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-gray-300 mt-2 flex-shrink-0" />
              <span className="text-gray-600 flex-1">{a.text}</span>
              <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(a.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
