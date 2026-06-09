'use client';
import { Project } from '@/lib/types';
import { PriorityBadge, ProjectStatusBadge } from '@/components/ui/Badge';
import { AvatarGroup } from '@/components/ui/Avatar';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Calendar, MoreHorizontal, Pin } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';
import { useState } from 'react';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const pct = project.totalTasks > 0 ? Math.round((project.completedTasks / project.totalTasks) * 100) : 0;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col gap-4 hover:shadow-md hover:border-gray-200 transition-all duration-150 relative group"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
    >
      {/* Three-dot menu */}
      <div className="absolute top-3.5 right-3.5">
        <button
          onClick={e => { e.preventDefault(); setMenuOpen(!menuOpen); }}
          className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
          aria-label="Project options"
          aria-haspopup="true"
          aria-expanded={menuOpen}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-gray-100 rounded-xl shadow-lg py-1 z-20 fade-in" role="menu">
            <Link href={`/projects/${project.id}`} className="block px-3 py-2 text-xs text-gray-700 hover:bg-gray-50" role="menuitem" onClick={() => setMenuOpen(false)}>View project</Link>
            <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 text-left" role="menuitem" onClick={() => setMenuOpen(false)}>
              <Pin className="w-3.5 h-3.5" /> Pin project
            </button>
          </div>
        )}
      </div>

      <Link href={`/projects/${project.id}`} className="block focus-visible:outline-none">
        {/* Project name */}
        <h3 className="text-base font-bold text-gray-900 mb-1">{project.name}</h3>
        <p className="text-xs text-gray-400 truncate">{project.client}</p>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-gray-500">{project.completedTasks}/{project.totalTasks} tasks</span>
            <span className="text-xs font-semibold text-gray-700">{pct}%</span>
          </div>
          <ProgressBar value={pct} />
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 mt-4 flex-wrap">
          <PriorityBadge priority={project.priority} />
          <ProjectStatusBadge status={project.status} />
        </div>

        {/* Date range */}
        {(project.startDate || project.endDate) && (
          <div className="flex items-center gap-1 mt-3 text-xs text-gray-400">
            <Calendar className="w-3.5 h-3.5" aria-hidden />
            <span>{formatDate(project.startDate)} – {formatDate(project.endDate)}</span>
          </div>
        )}

        {/* Team avatars */}
        <div className="mt-3">
          <AvatarGroup members={project.teamMembers} max={4} />
        </div>
      </Link>
    </div>
  );
}
