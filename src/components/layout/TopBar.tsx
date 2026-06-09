'use client';
import { Bell, ChevronDown, Play, Pause, Square, LogOut, Settings, User } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useApp, useShowToast } from '@/lib/store';
import { currentUser } from '@/lib/data';
import { Avatar } from '@/components/ui/Avatar';
import { formatElapsed } from '@/lib/utils';
import { NotificationPanel } from '@/components/notifications/NotificationPanel';

export function TopBar() {
  const { state, dispatch } = useApp();
  const showToast = useShowToast();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const unreadCount = state.notifications.filter(n => !n.read).length;
  const timerTask = state.timer.taskId ? state.tasks.find(t => t.id === state.timer.taskId) : null;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-3 sticky top-0 z-20 flex-shrink-0">
      {/* Timer strip */}
      {timerTask && (
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg flex-1 min-w-0 max-w-md">
          <span className="text-blue-600" aria-hidden><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></span>
          <span className="text-xs font-medium text-blue-800 truncate">{timerTask.title}</span>
          <span className="text-xs font-mono font-bold text-blue-700 ml-auto flex-shrink-0" aria-live="polite" aria-label={`Timer: ${formatElapsed(state.timer.elapsed)}`}>{formatElapsed(state.timer.elapsed)}</span>
          <button
            onClick={() => dispatch({ type: state.timer.running ? 'TIMER_PAUSE' : 'TIMER_START', taskId: state.timer.taskId! })}
            className="p-1 rounded hover:bg-blue-100 text-blue-600 flex-shrink-0"
            aria-label={state.timer.running ? 'Pause timer' : 'Resume timer'}
          >
            {state.timer.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
          <button
            onClick={() => { dispatch({ type: 'TIMER_STOP' }); showToast('Time logged successfully'); }}
            className="p-1 rounded hover:bg-blue-100 text-blue-600 flex-shrink-0"
            aria-label="Stop timer and log time"
          >
            <Square className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="flex-1" />

      {/* Notification bell */}
      <div ref={notifRef} className="relative">
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          aria-expanded={notifOpen}
          aria-haspopup="true"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" aria-hidden="true" />
          )}
        </button>
        {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
      </div>

      {/* User menu */}
      <div ref={userRef} className="relative">
        <button
          onClick={() => setUserOpen(!userOpen)}
          className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="User menu"
          aria-expanded={userOpen}
          aria-haspopup="true"
        >
          <Avatar member={currentUser} size="sm" />
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" aria-hidden />
        </button>
        {userOpen && (
          <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-100 rounded-xl shadow-lg py-1 z-50 fade-in" role="menu">
            {[
              { label: 'Profile', icon: User },
              { label: 'Settings', icon: Settings },
              { label: 'Log out', icon: LogOut },
            ].map(({ label, icon: Icon }) => (
              <button
                key={label}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left"
                role="menuitem"
                onClick={() => setUserOpen(false)}
              >
                <Icon className="w-4 h-4 text-gray-400" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
