'use client';
import { useApp } from '@/lib/store';
import { formatDateTime } from '@/lib/utils';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { NotificationType } from '@/lib/types';

const notifDot: Record<NotificationType, string> = {
  ASSIGNED: 'bg-green-500',
  DUE_SOON: 'bg-yellow-400',
  OVERDUE: 'bg-red-500',
  MENTION: 'bg-blue-500',
  STATUS_CHANGE: 'bg-gray-400',
  HOUR_REMINDER: 'bg-yellow-400',
};

const notifIcon: Record<NotificationType, string> = {
  ASSIGNED: '📋',
  DUE_SOON: '📅',
  OVERDUE: '🔴',
  MENTION: '💬',
  STATUS_CHANGE: '🔄',
  HOUR_REMINDER: '⏰',
};

export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'mentions'>('all');

  const filtered = state.notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'mentions') return n.type === 'MENTION';
    return true;
  });

  const today = filtered.filter(n => {
    const d = new Date(n.timestamp);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  const yesterday = filtered.filter(n => {
    const d = new Date(n.timestamp);
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return d.toDateString() === y.toDateString();
  });

  const earlier = filtered.filter(n => {
    const d = new Date(n.timestamp);
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return d < y;
  });

  return (
    <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 fade-in overflow-hidden" role="dialog" aria-label="Notifications">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
        <button
          onClick={() => dispatch({ type: 'MARK_ALL_READ' })}
          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700"
          aria-label="Mark all as read"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Mark all read
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex border-b border-gray-100 px-4">
        {(['all', 'unread', 'mentions'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`py-2 mr-4 text-xs font-medium border-b-2 capitalize transition-colors ${filter === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="max-h-96 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <Bell className="w-10 h-10 text-gray-200 mb-3" />
            <p className="text-sm font-medium text-gray-600">All caught up!</p>
            <p className="text-xs text-gray-400 mt-1">No new notifications.</p>
          </div>
        ) : (
          <>
            {today.length > 0 && (
              <div>
                <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">Today</p>
                {today.map(n => <NotifItem key={n.id} notif={n} onClose={onClose} />)}
              </div>
            )}
            {yesterday.length > 0 && (
              <div>
                <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">Yesterday</p>
                {yesterday.map(n => <NotifItem key={n.id} notif={n} onClose={onClose} />)}
              </div>
            )}
            {earlier.length > 0 && (
              <div>
                <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">Earlier</p>
                {earlier.map(n => <NotifItem key={n.id} notif={n} onClose={onClose} />)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function NotifItem({ notif, onClose }: { notif: ReturnType<typeof useApp>['state']['notifications'][0]; onClose: () => void }) {
  const { dispatch } = useApp();
  return (
    <button
      className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 text-left transition-colors ${!notif.read ? 'bg-blue-50/40' : ''}`}
      onClick={() => { dispatch({ type: 'MARK_NOTIFICATION_READ', id: notif.id }); onClose(); }}
      aria-label={`${notif.title}: ${notif.body}`}
    >
      <span className="text-base mt-0.5 flex-shrink-0">{notifIcon[notif.type]}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-800">{notif.title}</p>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notif.body}</p>
        <p className="text-xs text-gray-400 mt-1">{formatDateTime(notif.timestamp)}</p>
      </div>
      {!notif.read && (
        <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${notifDot[notif.type]}`} aria-label="Unread" />
      )}
    </button>
  );
}
