'use client';
import { useApp } from '@/lib/store';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export function Toast() {
  const { state } = useApp();
  const { toast } = state;

  if (!toast.visible) return null;

  const icons = {
    success: <CheckCircle className="w-4 h-4 text-green-500" />,
    error: <AlertCircle className="w-4 h-4 text-red-500" />,
    info: <Info className="w-4 h-4 text-blue-500" />,
  };

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 bg-white px-4 py-3 rounded-xl shadow-lg border border-gray-100 toast-in text-sm font-medium text-gray-800 whitespace-nowrap"
      role="alert"
      aria-live="assertive"
    >
      {icons[toast.type]}
      {toast.message}
    </div>
  );
}
