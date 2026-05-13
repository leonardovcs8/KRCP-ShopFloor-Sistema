import React from 'react';
import { KanbanBoard } from '../components/KanbanBoard';

export const DashboardView: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col">
      {/* Encabezado del Dashboard */}
      <div className="p-6 pb-2 flex justify-between items-center">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-komatsu-blue flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-komatsu-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <h1 className="text-3xl font-extrabold text-komatsu-blue tracking-tight">
              Control de Taller
            </h1>
          </div>
          <p className="text-slate-500 text-sm font-medium">Sistema de gestión de órdenes de servicio y estado de equipos</p>
        </div>

        {/* Logo Komatsu Mitsui Real */}
        <div className="flex items-center justify-center">
          <img 
            src="/logo.png" 
            alt="Logo Komatsu Mitsui" 
            className="h-16 object-contain" 
            onError={(e) => {
              // Fallback si la imagen aún no se ha colocado en la carpeta
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML = '<div class="w-48 h-16 bg-white border-2 border-dashed border-slate-300 flex items-center justify-center rounded-lg shadow-sm"><span class="text-slate-400 font-bold text-sm text-center px-2">Falta logo.png en public</span></div>';
            }}
          />
        </div>
      </div>

      {/* Área Principal - Panel de Trabajo (Kanban) */}
      <div className="flex-1">
        <KanbanBoard />
      </div>
    </div>
  );
};
