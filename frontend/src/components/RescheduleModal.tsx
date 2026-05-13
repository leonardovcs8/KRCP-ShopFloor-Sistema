import React, { useState } from 'react';

interface RescheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reasonText: string) => Promise<void>;
}

export const RescheduleModal: React.FC<RescheduleModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError('Por favor, ingrese el motivo de la reprogramación.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    
    try {
      await onConfirm(reason);
      setReason(''); // Reset state after success
    } catch (e) {
      setError('Error al procesar la reprogramación.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="p-6 border-b border-slate-100 bg-red-50">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-red-700 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              Reprogramar Orden
            </h3>
            <button onClick={onClose} className="text-red-400 hover:text-red-700 transition-colors" disabled={isSubmitting}>
              ✕
            </button>
          </div>
        </div>
        
        <div className="p-6 bg-white">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Motivo de la reprogramación:
          </label>
          <textarea 
            className={`w-full bg-slate-50 border ${error ? 'border-red-400 focus:ring-red-500' : 'border-slate-300 focus:ring-komatsu-blue'} text-slate-700 text-sm rounded-lg block p-3 font-medium min-h-[120px] resize-none focus:outline-none focus:ring-2 transition-all`}
            placeholder="Describa por qué la orden no puede continuar..."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            disabled={isSubmitting}
          />
          {error && <p className="text-red-500 text-sm mt-2 font-medium animate-in slide-in-from-top-1">{error}</p>}
        </div>
        
        <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button 
            className="px-5 py-2.5 rounded-lg font-bold text-slate-600 hover:bg-slate-200 transition-all"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </button>
          <button 
            className="px-6 py-2.5 rounded-lg font-bold text-white bg-red-600 hover:bg-red-700 shadow-md transition-all flex items-center gap-2"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : null}
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};
