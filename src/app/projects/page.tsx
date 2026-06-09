'use client';
import { useApp } from '@/lib/store';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { SkeletonProjectCard } from '@/components/ui/SkeletonCard';
import { Search, Grid, List, AlertTriangle, RefreshCw, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { ProjectStatus } from '@/lib/types';
import { PriorityBadge, ProjectStatusBadge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { AvatarGroup } from '@/components/ui/Avatar';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

type FilterTab = 'all' | 'pinned' | 'working' | 'completed' | 'paused';

function EmptyProjects() {
  return (
    <div className="flex flex-col items-center justify-center py-20 fade-in">
      <FolderOpen className="w-16 h-16 text-gray-200 mb-4" />
      <h3 className="text-base font-semibold text-gray-700 mb-1">No projects yet</h3>
      <p className="text-sm text-gray-400 text-center max-w-xs">Your PM will assign you to projects shortly.</p>
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <AlertTriangle className="w-12 h-12 text-red-300 mb-4" />
      <h3 className="text-base font-semibold text-gray-700 mb-1">Something went wrong</h3>
      <p className="text-sm text-gray-400 mb-4">Could not load your projects.</p>
      <button onClick={onRetry} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
        <RefreshCw className="w-4 h-4" /> Retry
      </button>
    </div>
  );
}

const statusMap: Record<FilterTab, ProjectStatus | 'all' | 'pinned'> = {
  all: 'all', pinned: 'pinned', working: 'WORKING', completed: 'COMPLETED', paused: 'PAUSED',
};

export default function ProjectsPage() {
  const { state } = useApp();
  const [loading] = useState(false);
  const [error] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const filtered = state.projects.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.client.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeTab === 'pinned') return p.pinned;
    if (activeTab !== 'all') return p.status === statusMap[activeTab];
    return true;
  });

  const tabCounts: Record<FilterTab, number> = {
    all: state.projects.length,
    pinned: state.projects.filter(p => p.pinned).length,
    working: state.projects.filter(p => p.status === 'WORKING').length,
    completed: state.projects.filter(p => p.status === 'COMPLETED').length,
    paused: state.projects.filter(p => p.status === 'PAUSED').length,
  };

  if (loading) return (
    <div className="px-6 py-5">
      <div className="h-7 w-32 skeleton rounded mb-6" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <SkeletonProjectCard key={i} />)}
      </div>
    </div>
  );

  if (error) return <div className="p-6"><ErrorState onRetry={() => {}} /></div>;

  return (
    <div className="px-6 py-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Projects <span className="text-gray-400 font-normal text-lg">({state.projects.length})</span></h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 w-44"
              aria-label="Search projects"
            />
          </div>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg border transition-colors ${viewMode === 'grid' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg border transition-colors ${viewMode === 'list' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex border-b border-gray-100 mb-6 gap-0">
        {(Object.keys(tabCounts) as FilterTab[]).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-1 px-3 py-2 text-sm font-medium border-b-2 capitalize transition-colors mr-2 ${activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            aria-current={activeTab === tab ? 'true' : undefined}
          >
            {tab} <span className="text-xs">({tabCounts[tab]})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? <EmptyProjects /> : (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(p => <ProjectCard key={p.id} project={p} />)}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <table className="w-full text-sm" role="grid">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {['Project', 'Client', 'Progress', 'Priority', 'Status', 'Team', 'Due'].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => {
                  const pct = p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 0;
                  return (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/projects/${p.id}`} className="font-semibold text-gray-900 hover:text-blue-600">{p.name}</Link>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{p.client}</td>
                      <td className="px-4 py-3 w-32">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={pct} className="w-20" />
                          <span className="text-xs text-gray-500">{pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3"><PriorityBadge priority={p.priority} /></td>
                      <td className="px-4 py-3"><ProjectStatusBadge status={p.status} /></td>
                      <td className="px-4 py-3"><AvatarGroup members={p.teamMembers} max={3} /></td>
                      <td className="px-4 py-3 text-xs text-gray-500">{formatDate(p.endDate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
