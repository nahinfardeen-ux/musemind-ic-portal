import { type ClassValue, clsx } from 'clsx';
import { Task, Priority, TaskStatus, ProjectStatus } from './types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
}

export function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
}

export function isToday(dueDate: string | null): boolean {
  if (!dueDate) return false;
  const today = new Date();
  const due = new Date(dueDate);
  return due.getFullYear() === today.getFullYear() &&
    due.getMonth() === today.getMonth() &&
    due.getDate() === today.getDate();
}

export function isThisWeek(dueDate: string | null): boolean {
  if (!dueDate) return false;
  if (isToday(dueDate) || isOverdue(dueDate)) return false;
  const today = new Date();
  const due = new Date(dueDate);
  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (6 - today.getDay()));
  endOfWeek.setHours(23, 59, 59, 999);
  return due <= endOfWeek;
}

export function isUpcoming(dueDate: string | null): boolean {
  if (!dueDate) return false;
  if (isToday(dueDate) || isThisWeek(dueDate) || isOverdue(dueDate)) return false;
  return new Date(dueDate) > new Date();
}

export function groupTasksByTime(tasks: Task[]) {
  const overdue: Task[] = [];
  const today: Task[] = [];
  const thisWeek: Task[] = [];
  const upcoming: Task[] = [];
  const noDueDate: Task[] = [];

  tasks.forEach(task => {
    if (task.status === 'DONE') return;
    if (!task.dueDate) { noDueDate.push(task); return; }
    if (isOverdue(task.dueDate)) overdue.push(task);
    else if (isToday(task.dueDate)) today.push(task);
    else if (isThisWeek(task.dueDate)) thisWeek.push(task);
    else upcoming.push(task);
  });

  return { overdue, today, thisWeek, upcoming, noDueDate };
}

export function getPriorityColors(priority: Priority) {
  switch (priority) {
    case 'HIGH': return { bg: 'bg-red-500', text: 'text-white', label: 'HIGH' };
    case 'MEDIUM': return { bg: 'bg-yellow-400', text: 'text-gray-800', label: 'MEDIUM' };
    case 'LOW': return { bg: 'bg-gray-400', text: 'text-white', label: 'LOW' };
  }
}

export function getStatusColors(status: TaskStatus) {
  switch (status) {
    case 'TODO': return { dot: 'bg-gray-300', text: 'To Do', badge: 'bg-gray-100 text-gray-600' };
    case 'SPRINT_BACKLOG': return { dot: 'bg-purple-400', text: 'Sprint Backlog', badge: 'bg-purple-100 text-purple-700' };
    case 'IN_PROGRESS': return { dot: 'bg-blue-500', text: 'In Progress', badge: 'bg-blue-100 text-blue-700' };
    case 'IN_REVIEW': return { dot: 'bg-yellow-400', text: 'In Review', badge: 'bg-yellow-100 text-yellow-700' };
    case 'DONE': return { dot: 'bg-green-500', text: 'Done', badge: 'bg-green-100 text-green-700' };
  }
}

export function getProjectStatusColors(status: ProjectStatus) {
  switch (status) {
    case 'WORKING': return { bg: 'bg-blue-500', text: 'text-white', label: 'WORKING' };
    case 'PAUSED': return { bg: 'bg-gray-400', text: 'text-white', label: 'PAUSED' };
    case 'COMPLETED': return { bg: 'bg-green-500', text: 'text-white', label: 'COMPLETED' };
  }
}

export function getCategoryColor(category: string) {
  const map: Record<string, string> = {
    'UI Design': 'bg-blue-100 text-blue-700',
    'UX Research': 'bg-purple-100 text-purple-700',
    'Design System': 'bg-pink-100 text-pink-700',
    'Development': 'bg-orange-100 text-orange-700',
  };
  return map[category] || 'bg-gray-100 text-gray-600';
}

export function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}
