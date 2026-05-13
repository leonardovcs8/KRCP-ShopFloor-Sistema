import React, { useState } from 'react';
import type { ServiceOrder } from '../types/ServiceOrder';
import { RescheduleModal } from './RescheduleModal';
import { startDowntime, stopDowntime, getAiDiagnostic, getServiceOrderById } from '../services/apiService';

interface WorkPanelProps {
  activeOrder: ServiceOrder;
  onBack: () => void;
  onFinalize: (id: string) => Promise<void>;
  onReschedule: (id: string, reason: string) => Promise<void>;
}

export const WorkPanel: React.FC<WorkPanelProps> = ({ activeOrder, onBack, onFinalize, onReschedule }) => {
  const [isFinishing, setIsFinishing] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  
  // Estados para Control de Paradas
  const [activeDowntimeReasonId, setActiveDowntimeReasonId] = useState<number | null>(null);
  const [unplannedReason, setUnplannedReason] = useState<string>('');
  const [plannedReason, setPlannedReason] = useState<string>('');
  const [isDowntimeProcessing, setIsDowntimeProcessing] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  React.useEffect(() => {
    let isMounted = true;
    const fetchOrderDetails = async () => {
      try {
        const orderDetails = await getServiceOrderById(activeOrder.id);
        if (isMounted) {
          if (orderDetails.hasActiveDowntime) {
            setActiveDowntimeReasonId(1);
          }
          setIsInitializing(false);
        }
      } catch (error) {
        console.error('Error fetching order details:', error);
        if (isMounted) setIsInitializing(false);
      }
    };
    fetchOrderDetails();
    return () => { isMounted = false; };
  }, [activeOrder.id]);

  // Helper flags
  const isAnyDowntimeActive = activeDowntimeReasonId !== null;
  const isUnplannedActive = isAnyDowntimeActive && [1, 2, 3].includes(activeDowntimeReasonId);
  const isPlannedActive = isAnyDowntimeActive && [4, 5, 6].includes(activeDowntimeReasonId);

  // Estados para el Asistente IA
  const [symptomText, setSymptomText] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleStartDowntime = async (reasonIdStr: string) => {
    if (!reasonIdStr) {
      alert("Seleccione un motivo primero.");
      return;
    }
    const reasonId = parseInt(reasonIdStr, 10);
    setIsDowntimeProcessing(true);
    try {
      await startDowntime(activeOrder.id, reasonId);
      setActiveDowntimeReasonId(reasonId);
    } catch (e) {
      alert("Error al iniciar la parada.");
    } finally {
      setIsDowntimeProcessing(false);
    }
  };

  const handleStopDowntime = async () => {
    setIsDowntimeProcessing(true);
    try {
      await stopDowntime(activeOrder.id);
      setActiveDowntimeReasonId(null);
      setUnplannedReason('');
      setPlannedReason('');
    } catch (e) {
      alert("Error al detener la parada.");
    } finally {
      setIsDowntimeProcessing(false);
    }
  };

  const handleAiConsult = async () => {
    if (!symptomText.trim()) return;
    setIsAiLoading(true);
    setAiResponse('');
    try {
      const result = await getAiDiagnostic(activeOrder.id, symptomText);
      setAiResponse(result.aiSuggestion);
    } catch (error) {
      setAiResponse('Hubo un error al consultar a la IA. Verifique la consola o intente de nuevo.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col bg-slate-50 animate-in fade-in duration-300 overflow-y-auto">
      {/* Cabecera */}
      <div className="flex items-center gap-4 mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-komatsu-blue transition-colors flex items-center gap-2 font-semibold"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Volver al Tablero
        </button>
        <div className="h-8 w-px bg-slate-200"></div>
        <h2 className="text-xl font-bold text-slate-800">
          {activeOrder.code} <span className="text-komatsu-blue mx-2">•</span> {activeOrder.currentStage || 'SIN ETAPA'}
        </h2>
      </div>

      {isInitializing ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
          <svg className="animate-spin h-10 w-10 text-komatsu-blue mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <p className="font-medium text-lg animate-pulse">Obteniendo estado del equipo en tiempo real...</p>
        </div>
      ) : (
        <>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto w-full mb-8">
            {/* Sección 1: Unplanned Downtime */}
        <div className={`p-6 rounded-2xl shadow-sm border flex flex-col gap-4 h-fit transition-all ${isUnplannedActive ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isUnplannedActive ? 'bg-blue-600 text-white shadow-md animate-pulse' : 'bg-blue-100 text-blue-600'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-lg font-bold text-slate-800">Unplanned Downtime</h3>
          </div>
          <p className="text-sm text-slate-500 mb-2">Parada no planificada durante la operación.</p>
          
          <div className="flex gap-3">
            <select 
              className="flex-1 bg-slate-50 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-komatsu-blue focus:border-komatsu-blue block w-full p-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              value={unplannedReason}
              onChange={(e) => setUnplannedReason(e.target.value)}
              disabled={isAnyDowntimeActive || isDowntimeProcessing}
            >
              <option value="">Seleccione un motivo...</option>
              <option value="1">Falta de repuesto</option>
              <option value="2">Máquina no disponible</option>
              <option value="3">Falta de personal</option>
            </select>
            
            {isUnplannedActive ? (
              <button 
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors flex items-center gap-2 min-w-[140px] justify-center"
                onClick={handleStopDowntime}
                disabled={isDowntimeProcessing}
              >
                {isDowntimeProcessing ? 'Cargando...' : 'REANUDAR'}
              </button>
            ) : (
              <button 
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors flex items-center gap-2 min-w-[140px] justify-center"
                onClick={() => handleStartDowntime(unplannedReason)}
                disabled={isAnyDowntimeActive || isDowntimeProcessing}
              >
                STOP
              </button>
            )}
          </div>
        </div>

        {/* Sección 2: Planned Downtime */}
        <div className={`p-6 rounded-2xl shadow-sm border flex flex-col gap-4 h-fit transition-all ${isPlannedActive ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-200' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isPlannedActive ? 'bg-rose-600 text-white shadow-md animate-pulse' : 'bg-rose-100 text-rose-600'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h3 className="text-lg font-bold text-slate-800">Planned Downtime</h3>
          </div>
          <p className="text-sm text-slate-500 mb-2">Parada planificada o inspección requerida.</p>
          
          <div className="flex gap-3">
            <select 
              className="flex-1 bg-slate-50 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-rose-500 focus:border-rose-500 block w-full p-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              value={plannedReason}
              onChange={(e) => setPlannedReason(e.target.value)}
              disabled={isAnyDowntimeActive || isDowntimeProcessing}
            >
              <option value="">Seleccione una inspección...</option>
              <option value="4">Inspección de calidad</option>
              <option value="5">Prueba de flexión</option>
              <option value="6">Espera de aprobación</option>
            </select>
            
            {isPlannedActive ? (
              <button 
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors flex items-center gap-2 min-w-[140px] justify-center"
                onClick={handleStopDowntime}
                disabled={isDowntimeProcessing}
              >
                {isDowntimeProcessing ? 'Cargando...' : 'REANUDAR'}
              </button>
            ) : (
              <button 
                className="bg-rose-500 hover:bg-rose-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors flex items-center gap-2 min-w-[140px] justify-center"
                onClick={() => handleStartDowntime(plannedReason)}
                disabled={isAnyDowntimeActive || isDowntimeProcessing}
              >
                STOP
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sección 3: Asistente Predictivo (IA) */}
      <div className="max-w-5xl mx-auto w-full bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8 transition-all">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Asistente Predictivo (IA)</h3>
            <p className="text-sm text-slate-500">Describa un síntoma para recibir una sugerencia de diagnóstico basada en inteligencia artificial.</p>
          </div>
        </div>
        
        <div className="flex flex-col gap-4">
          <div className="flex gap-4 items-start">
            <textarea
              className="flex-1 bg-slate-50 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-3 font-medium resize-none min-h-[80px]"
              placeholder="Ej: El motor vibra al superar las 2000 RPM..."
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
              disabled={isAnyDowntimeActive || isAiLoading}
            />
            <button 
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg shadow-md transition-all flex items-center gap-2 h-fit"
              onClick={handleAiConsult}
              disabled={!symptomText.trim() || isAnyDowntimeActive || isAiLoading}
            >
              {isAiLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Consultando...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                  Consultar a la IA
                </>
              )}
            </button>
          </div>

          {aiResponse && (
            <div className="mt-2 bg-purple-50 border border-purple-200 rounded-lg p-5 animate-in slide-in-from-top-2">
              <h4 className="text-sm font-bold text-purple-800 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Diagnóstico Sugerido:
              </h4>
              <p className="text-slate-700 text-sm leading-relaxed font-medium whitespace-pre-wrap">
                {aiResponse}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Pie de página (Acciones Finales) */}
      <div className="mt-auto pt-4 flex justify-center gap-6 max-w-3xl mx-auto w-full">
        <button 
          className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all hover:-translate-y-1 disabled:hover:translate-y-0 text-lg flex items-center justify-center gap-3"
          onClick={() => setIsRescheduleOpen(true)}
          disabled={isAnyDowntimeActive}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          Reprogramación
        </button>
        <button 
          className={`flex-1 text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all hover:-translate-y-1 disabled:hover:translate-y-0 text-lg flex items-center justify-center gap-3 ${
            isFinishing || isAnyDowntimeActive ? 'bg-slate-400 cursor-not-allowed' : 'bg-komatsu-blue hover:bg-blue-800'
          }`}
          onClick={async () => {
            setIsFinishing(true);
            await onFinalize(activeOrder.id);
            setIsFinishing(false);
          }}
          disabled={isFinishing || isAnyDowntimeActive}
        >
          {isFinishing ? (
            <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          )}
          {isFinishing ? 'Procesando...' : 'Finalizar'}
        </button>
      </div>

      <RescheduleModal 
        isOpen={isRescheduleOpen} 
        onClose={() => setIsRescheduleOpen(false)} 
        onConfirm={async (reason) => {
          await onReschedule(activeOrder.id, reason);
        }} 
      />
        </>
      )}
    </div>
  );
};
