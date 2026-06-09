import { cn } from '@/lib/utils';
import { Priority, TaskStatus, ProjectStatus } from '@/lib/types';
import { getPriorityColors, getStatusColors, getProjectStatusColors, getCategoryColor } from '@/lib/utils';

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { bg, text, label } = getPriorityColors(priority);
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold tracking-wide', bg, text)}>
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { badge, text } = getStatusColors(status);
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', badge)}>
      {text}
    </span>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const { bg, text, label } = getProjectStatusColors(status);
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold tracking-wide', bg, text)}>
      {label}
    </span>
  );
}

export function CategoryBadge({ category }: { category: string }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', getCategoryColor(category))}>
      {category}
    </span>
  );
}

export function StatusDot({ status }: { status: TaskStatus }) {
  const { dot } = getStatusColors(status);
  return <span className={cn('w-2.5 h-2.5 rounded-full flex-shrink-0', dot)} />;
}
