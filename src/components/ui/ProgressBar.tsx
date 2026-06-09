import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number; // 0–100
  className?: string;
  color?: string;
  height?: string;
}

export function ProgressBar({ value, className, color = 'bg-blue-500', height = 'h-1.5' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={cn('w-full bg-gray-200 rounded-full overflow-hidden', height, className)} role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full transition-all duration-300', color)} style={{ width: `${clamped}%` }} />
    </div>
  );
}
