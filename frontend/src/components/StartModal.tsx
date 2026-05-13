import React, { useState } from 'react';

interface StartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (stage: 'DESARME' | 'ARMADO') => void;
  selectedCount: number;
}

export const StartModal: React.FC<StartModalProps> = ({ isOpen, onClose, onConfirm, selectedCount }) => {
  const [stage, setStage] = useState<'DESARME' | 'ARMADO'>('DESARME');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-komatsu-blue flex items-center gap-2">
              <svg className="w-6 h-6 text-komatsu-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Iniciar Operación
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <p className="text-sm text-slate-500 mt-2 font-medium">
            Se actualizarán {selectedCount} {selectedCount === 1 ? 'orden' : 'órdenes'} a estado en proceso.
          </p>
        </div>
        
        <div className="p-6 bg-white">
          <p className="text-sm font-semibold text-slate-700 mb-4">Seleccione la etapa de inicio:</p>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              className={`relative p-5 rounded-xl border-2 transition-all flex flex-col items-center gap-3 overflow-hidden ${stage === 'DESARME' ? 'border-komatsu-blue bg-blue-50 text-komatsu-blue shadow-inner' : 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-500 hover:text-slate-700'}`}
              onClick={() => setStage('DESARME')}
            >
              {stage === 'DESARME' && <div className="absolute top-0 right-0 w-16 h-16 bg-komatsu-yellow/20 rounded-bl-full -mr-8 -mt-8" />}
              <svg className="w-8 h-8 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              <span className="font-bold tracking-wider text-sm relative z-10">DESARME</span>
            </button>
            <button
              className={`relative p-5 rounded-xl border-2 transition-all flex flex-col items-center gap-3 overflow-hidden ${stage === 'ARMADO' ? 'border-komatsu-blue bg-blue-50 text-komatsu-blue shadow-inner' : 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-500 hover:text-slate-700'}`}
              onClick={() => setStage('ARMADO')}
            >
              {stage === 'ARMADO' && <div className="absolute top-0 right-0 w-16 h-16 bg-komatsu-yellow/20 rounded-bl-full -mr-8 -mt-8" />}
              <svg className="w-8 h-8 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>
              <span className="font-bold tracking-wider text-sm relative z-10">ARMADO</span>
            </button>
          </div>
        </div>
        
        <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button 
            className="px-5 py-2.5 rounded-lg font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-200 transition-all"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button 
            className="px-6 py-2.5 rounded-lg font-bold text-komatsu-blue bg-komatsu-yellow hover:bg-yellow-400 shadow-md shadow-yellow-400/20 transition-all"
            onClick={() => {
              onConfirm(stage);
              onClose();
            }}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};
