'use client';
import { TeamMember } from '@/lib/types';
import { cn } from '@/lib/utils';

interface AvatarProps {
  member: TeamMember;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({ member, size = 'md', className }: AvatarProps) {
  const sizes = { sm: 'w-6 h-6 text-xs', md: 'w-8 h-8 text-sm', lg: 'w-10 h-10 text-base' };
  return (
    <div
      className={cn('rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0', sizes[size], className)}
      style={{ backgroundColor: member.color }}
      title={member.name}
      aria-label={member.name}
    >
      {member.initials}
    </div>
  );
}

interface AvatarGroupProps {
  members: TeamMember[];
  max?: number;
  size?: 'sm' | 'md';
}

export function AvatarGroup({ members, max = 4, size = 'sm' }: AvatarGroupProps) {
  const shown = members.slice(0, max);
  const overflow = members.length - max;
  const sizeCls = size === 'sm' ? 'w-6 h-6 text-xs' : 'w-8 h-8 text-sm';
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map(m => (
        <div
          key={m.id}
          className={cn('rounded-full flex items-center justify-center font-semibold text-white border-2 border-white flex-shrink-0', sizeCls)}
          style={{ backgroundColor: m.color }}
          title={m.name}
          aria-label={m.name}
        >
          {m.initials}
        </div>
      ))}
      {overflow > 0 && (
        <div className={cn('rounded-full flex items-center justify-center font-semibold bg-gray-200 text-gray-600 border-2 border-white flex-shrink-0', sizeCls)}>
          +{overflow}
        </div>
      )}
    </div>
  );
}
