'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CheckSquare, Folder, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { currentUser } from '@/lib/data';
import { Avatar } from '@/components/ui/Avatar';
import { useState } from 'react';

const navItems = [
  { href: '/my-tasks', label: 'My Tasks', icon: CheckSquare },
  { href: '/projects', label: 'Projects', icon: Folder },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        'flex flex-col bg-white border-r border-gray-100 h-screen sticky top-0 transition-all duration-200 z-30',
        collapsed ? 'w-16' : 'w-56'
      )}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className={cn('flex items-center border-b border-gray-100 h-14 px-4 flex-shrink-0', collapsed ? 'justify-center' : 'gap-2.5')}>
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-sm">M</span>
        </div>
        {!collapsed && <span className="font-bold text-gray-900 text-base tracking-tight">Musemind</span>}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-2 space-y-1" aria-label="Primary">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500',
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                collapsed && 'justify-center px-2'
              )}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 pb-2 border-t border-gray-100">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors mt-2',
            collapsed ? 'justify-center' : ''
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>}
        </button>

        {/* User */}
        <div className={cn('flex items-center gap-2.5 px-3 py-2 rounded-lg mt-1', collapsed && 'justify-center px-0')}>
          <Avatar member={currentUser} size="sm" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-800 truncate">{currentUser.name}</p>
              <p className="text-xs text-gray-400 truncate">Designer</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
