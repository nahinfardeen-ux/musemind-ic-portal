'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Task, Project, Notification, TimerState, TaskStatus } from './types';
import { tasks as initialTasks, projects as initialProjects, notifications as initialNotifications } from './data';

interface AppState {
  tasks: Task[];
  projects: Project[];
  notifications: Notification[];
  timer: TimerState;
  activeTaskId: string | null;
  sidePanel: { open: boolean; taskId: string | null };
  toast: { visible: boolean; message: string; type: 'success' | 'error' | 'info' };
  eodNudge: { visible: boolean };
}

type Action =
  | { type: 'LOG_HOURS'; taskId: string; hours: number }
  | { type: 'UPDATE_STATUS'; taskId: string; status: TaskStatus }
  | { type: 'TOGGLE_SUBTASK'; taskId: string; subtaskId: string }
  | { type: 'ADD_COMMENT'; taskId: string; content: string }
  | { type: 'TIMER_START'; taskId: string }
  | { type: 'TIMER_PAUSE' }
  | { type: 'TIMER_STOP' }
  | { type: 'TIMER_TICK' }
  | { type: 'OPEN_PANEL'; taskId: string }
  | { type: 'CLOSE_PANEL' }
  | { type: 'SHOW_TOAST'; message: string; toastType: 'success' | 'error' | 'info' }
  | { type: 'HIDE_TOAST' }
  | { type: 'MARK_NOTIFICATION_READ'; id: string }
  | { type: 'MARK_ALL_READ' }
  | { type: 'DISMISS_EOD_NUDGE' };

const initialState: AppState = {
  tasks: initialTasks,
  projects: initialProjects,
  notifications: initialNotifications,
  timer: { taskId: null, startTime: null, elapsed: 0, running: false },
  activeTaskId: null,
  sidePanel: { open: false, taskId: null },
  toast: { visible: false, message: '', type: 'success' },
  eodNudge: { visible: true },
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOG_HOURS':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId
            ? { ...t, loggedHours: action.hours, timeEntries: [...t.timeEntries, { id: `te${Date.now()}`, date: new Date().toISOString().split('T')[0], hours: action.hours - t.loggedHours, userId: 'u1', userName: 'Fardeen' }] }
            : t
        ),
      };

    case 'UPDATE_STATUS':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId ? { ...t, status: action.status } : t
        ),
      };

    case 'TOGGLE_SUBTASK':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId
            ? { ...t, subtasks: t.subtasks.map(st => st.id === action.subtaskId ? { ...st, completed: !st.completed } : st) }
            : t
        ),
      };

    case 'ADD_COMMENT':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId
            ? { ...t, comments: [...t.comments, { id: `c${Date.now()}`, userId: 'u1', userName: 'Fardeen', userInitials: 'FN', userColor: '#2B7DE9', content: action.content, timestamp: new Date().toISOString() }] }
            : t
        ),
      };

    case 'TIMER_START': {
      const newTimer: TimerState = {
        taskId: action.taskId,
        startTime: Date.now(),
        elapsed: state.timer.taskId === action.taskId ? state.timer.elapsed : 0,
        running: true,
      };
      return { ...state, timer: newTimer };
    }

    case 'TIMER_PAUSE':
      return {
        ...state,
        timer: { ...state.timer, running: false, startTime: null },
      };

    case 'TIMER_STOP': {
      const elapsedHours = Math.round((state.timer.elapsed / 3600) * 100) / 100;
      if (state.timer.taskId && elapsedHours > 0) {
        return {
          ...state,
          timer: { taskId: null, startTime: null, elapsed: 0, running: false },
          tasks: state.tasks.map(t =>
            t.id === state.timer.taskId
              ? { ...t, loggedHours: t.loggedHours + elapsedHours }
              : t
          ),
        };
      }
      return { ...state, timer: { taskId: null, startTime: null, elapsed: 0, running: false } };
    }

    case 'TIMER_TICK':
      if (!state.timer.running || !state.timer.startTime) return state;
      return {
        ...state,
        timer: { ...state.timer, elapsed: state.timer.elapsed + 1 },
      };

    case 'OPEN_PANEL':
      return { ...state, sidePanel: { open: true, taskId: action.taskId } };

    case 'CLOSE_PANEL':
      return { ...state, sidePanel: { open: false, taskId: null } };

    case 'SHOW_TOAST':
      return { ...state, toast: { visible: true, message: action.message, type: action.toastType } };

    case 'HIDE_TOAST':
      return { ...state, toast: { ...state.toast, visible: false } };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n => n.id === action.id ? { ...n, read: true } : n),
      };

    case 'MARK_ALL_READ':
      return {
        ...state,
        notifications: state.notifications.map(n => ({ ...n, read: true })),
      };

    case 'DISMISS_EOD_NUDGE':
      return { ...state, eodNudge: { visible: false } };

    default:
      return state;
  }
}

const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> } | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (!state.timer.running) return;
    const id = setInterval(() => dispatch({ type: 'TIMER_TICK' }), 1000);
    return () => clearInterval(id);
  }, [state.timer.running]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function useShowToast() {
  const { dispatch } = useApp();
  return useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    dispatch({ type: 'SHOW_TOAST', message, toastType: type });
    setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 3000);
  }, [dispatch]);
}
