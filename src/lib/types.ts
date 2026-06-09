export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
export type ProjectStatus = 'WORKING' | 'PAUSED' | 'COMPLETED';
export type TaskStatus = 'TODO' | 'SPRINT_BACKLOG' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type TaskCategory = 'UI Design' | 'UX Research' | 'Design System' | 'Development';
export type NotificationType = 'ASSIGNED' | 'DUE_SOON' | 'OVERDUE' | 'MENTION' | 'STATUS_CHANGE' | 'HOUR_REMINDER';

export interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  initials: string;
  color: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TimeEntry {
  id: string;
  date: string;
  hours: number;
  userId: string;
  userName: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userInitials: string;
  userColor: string;
  content: string;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  projectId: string;
  projectName: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  estimatedHours: number;
  loggedHours: number;
  assigneeId: string;
  subtasks: Subtask[];
  timeEntries: TimeEntry[];
  comments: Comment[];
  description: string;
  attachments: string[];
  createdAt: string;
  createdBy: string;
}

export interface Milestone {
  id: string;
  title: string;
  date: string;
  completed: boolean;
  current: boolean;
}

export interface ActivityItem {
  id: string;
  text: string;
  timestamp: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  status: ProjectStatus;
  priority: Priority;
  startDate: string;
  endDate: string;
  totalTasks: number;
  completedTasks: number;
  teamMembers: TeamMember[];
  milestones: Milestone[];
  recentActivity: ActivityItem[];
  pinned: boolean;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  taskId?: string;
  projectId?: string;
}

export interface TimerState {
  taskId: string | null;
  startTime: number | null;
  elapsed: number;
  running: boolean;
}
