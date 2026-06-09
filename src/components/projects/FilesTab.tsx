'use client';
import { Paperclip, Link2, FileText, Plus } from 'lucide-react';

export function FilesTab() {
  return (
    <div className="px-6 py-4">
      <div className="bg-white rounded-xl border border-gray-100 p-8 text-center" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-gray-400" />
          </div>
        </div>
        <p className="text-sm font-medium text-gray-600 mb-1">No files yet</p>
        <p className="text-xs text-gray-400 mb-4">Upload documents, Figma files, or links to share with the team.</p>
        <div className="flex items-center justify-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Upload file
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50">
            <Link2 className="w-4 h-4" /> Add link
          </button>
        </div>
      </div>
    </div>
  );
}
