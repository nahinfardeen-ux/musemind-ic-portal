'use client';
import { use } from 'react';
import { useApp } from '@/lib/store';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, Users, User } from 'lucide-react';
import { OverviewTab } from '@/components/projects/OverviewTab';
import { KanbanBoard } from '@/components/projects/KanbanBoard';
import { ListView } from '@/components/projects/ListView';
import { FilesTab } from '@/components/projects/FilesTab';
import { useState } from 'react';
import { cn } from '@/lib/utils';

type Tab = 'overview' | 'kanban' | 'list' | 'files';

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showAll, setShowAll] = useState(false);

  const project = state.projects.find(p => p.id === id);
  if (!project) return notFound();

  const allTasks = state.tasks.filter(t => t.projectId === id);
  const myTasks = allTasks.filter(t => t.assigneeId === 'u1');
  const displayTasks = showAll ? allTasks : myTasks;
  const pct = project.totalTasks > 0 ? Math.round((project.completedTasks / project.totalTasks) * 100) : 0;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'kanban', label: 'Kanban' },
    { id: 'list', label: 'List' },
    { id: 'files', label: 'Files' },
  ];

  return (
    <div className="min-h-full">
      {/* Project header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="flex items-center gap-2 mb-3">
          <Link href="/projects" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors" aria-label="Back to Projects">
            <ArrowLeft className="w-4 h-4" /> Projects
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900">{project.name}</h1>
          <span className="text-sm text-gray-500">{project.completedTasks}/{project.totalTasks}</span>
          <button className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors ml-auto" aria-label="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">{project.client}</p>
      </div>

      {/* Tabs + My/All toggle */}
      <div className="bg-white border-b border-gray-100 px-6 flex items-center justify-between">
        <nav className="flex gap-1" aria-label="Project sections">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn('px-4 py-3 text-sm font-medium border-b-2 transition-colors', activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700')}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        {(activeTab === 'kanban' || activeTab === 'list') && (
          <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setShowAll(false)}
              className={cn('flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all', !showAll ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700')}
              aria-pressed={!showAll}
            >
              <User className="w-3.5 h-3.5" /> My Tasks
            </button>
            <button
              onClick={() => setShowAll(true)}
              className={cn('flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all', showAll ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700')}
              aria-pressed={showAll}
            >
              <Users className="w-3.5 h-3.5" /> All Tasks
            </button>
          </div>
        )}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && <OverviewTab project={project} myTasks={myTasks} allTasks={allTasks} />}
      {activeTab === 'kanban' && <KanbanBoard tasks={displayTasks} showAll={showAll} />}
      {activeTab === 'list' && <ListView tasks={displayTasks} />}
      {activeTab === 'files' && <FilesTab />}
    </div>
  );
}
