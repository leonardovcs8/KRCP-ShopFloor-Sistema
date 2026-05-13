import React from 'react';

interface KanbanColumnProps {
  title: string;
  count: number;
  headerColor: string;
  children: React.ReactNode;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ title, count, headerColor, children }) => {
  return (
    <div className="flex flex-col bg-white rounded-xl border border-slate-200 h-full max-h-[calc(100vh-12rem)] overflow-hidden shadow-sm">
      <div className={`p-4 border-b border-slate-200 flex justify-between items-center ${headerColor}`}>
        <h2 className="font-bold tracking-wider text-sm uppercase flex items-center gap-2">
          {title}
        </h2>
        <span className="bg-white/20 text-current text-xs font-bold px-2.5 py-1 rounded-full border border-current/20">
          {count}
        </span>
      </div>
      <div className="p-3 flex-1 overflow-y-auto space-y-1 bg-slate-50">
        {children}
        {count === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 opacity-70 py-10">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
            <p className="text-sm font-medium">No hay órdenes aquí</p>
          </div>
        )}
      </div>
    </div>
  );
};
