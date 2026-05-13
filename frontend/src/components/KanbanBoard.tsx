import React, { useState, useEffect } from 'react';
import { KanbanColumn } from './KanbanColumn';
import { OrderCard } from './OrderCard';
import { StartModal } from './StartModal';
import { WorkPanel } from './WorkPanel';
import { KpiDashboard } from './KpiDashboard';
import { rescheduleOrder, getServiceOrders, updateOrderStatus } from '../services/apiService';
import type { ServiceOrder } from '../types/ServiceOrder';

export const KanbanBoard: React.FC = () => {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [selectedTodoIds, setSelectedTodoIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeWorkOrder, setActiveWorkOrder] = useState<ServiceOrder | null>(null);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await getServiceOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error in fetchOrders', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const todoOrders = orders.filter(o => o.status === 'TODO');
  const inProcessOrders = orders.filter(o => o.status === 'IN-PROCESS');
  const doneOrders = orders.filter(o => o.status === 'DONE');

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedTodoIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedTodoIds(newSelected);
  };

  const handleStartOperation = () => {
    if (selectedTodoIds.size > 0) {
      setIsModalOpen(true);
    }
  };

  const confirmStart = async (stage: 'DESARME' | 'ARMADO') => {
    // Delegar a apiService
    const updatePromises = Array.from(selectedTodoIds).map(id => 
      updateOrderStatus(id, 'IN-PROCESS', stage)
    );
    
    await Promise.all(updatePromises);
    
    await fetchOrders();
    setSelectedTodoIds(new Set());
  };

  const handleFinalizeOrder = async (id: string) => {
    try {
      await updateOrderStatus(id, 'DONE');
      setActiveWorkOrder(null);
      await fetchOrders();
    } catch (error) {
      console.error('Error finalizando la orden:', error);
      alert('Hubo un error al intentar finalizar la orden. Verifique la consola.');
    }
  };

  const handleRescheduleOrder = async (id: string, reasonText: string) => {
    try {
      await rescheduleOrder(id, reasonText);
      setActiveWorkOrder(null);
      await fetchOrders();
    } catch (error) {
      console.error('Error reprogramando la orden:', error);
      throw error; // Rethrow to let the modal handle the error display
    }
  };

  const exportToCSV = () => {
    const headers = ['Código', 'Estado', 'Etapa Actual', 'Aprobación AST'];
    const rows = orders.map(order => [
      order.code,
      order.status,
      order.currentStage || 'N/A',
      order.isAstApproved ? 'Sí' : 'No'
    ]);
    
    // Agregamos BOM para que Excel lea UTF-8 correctamente
    const csvContent = '\uFEFF' + [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Reporte_KMT_ShopFloor.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (activeWorkOrder) {
    return <WorkPanel 
      activeOrder={activeWorkOrder} 
      onBack={() => setActiveWorkOrder(null)} 
      onFinalize={handleFinalizeOrder} 
      onReschedule={handleRescheduleOrder}
    />;
  }

  return (
    <div className="p-6 flex flex-col h-full bg-slate-50">
      
      {/* Nuevo Dashboard de KPIs (Referencia Visual) */}
      <KpiDashboard orders={orders} />

      <div className="mb-6 flex justify-between items-center">
        <button 
          onClick={exportToCSV}
          className="bg-white hover:bg-slate-100 text-slate-700 font-bold py-2.5 px-5 rounded-lg border border-slate-300 shadow-sm transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Descargar Reporte de Operaciones
        </button>

        {/* Panel de Trabajo Superior (Acciones) */}
        <button 
          className={`px-6 py-2.5 rounded-lg font-bold shadow-md transition-all duration-300 flex items-center gap-2 ${
            selectedTodoIds.size > 0 
              ? 'bg-komatsu-yellow hover:bg-yellow-400 text-komatsu-blue cursor-pointer hover:-translate-y-0.5' 
              : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-70 border border-slate-200'
          }`}
          disabled={selectedTodoIds.size === 0}
          onClick={handleStartOperation}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          INICIAR OPERACIÓN
          {selectedTodoIds.size > 0 && (
            <span className="bg-komatsu-blue px-2 py-0.5 rounded-full text-xs text-white ml-1 shadow-sm">
              {selectedTodoIds.size}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
        <KanbanColumn title="Por Hacer" count={todoOrders.length} headerColor="bg-slate-200 text-slate-700">
          {isLoading ? (
            <div className="text-center p-4 text-slate-500">Cargando órdenes...</div>
          ) : (
            todoOrders.map(order => (
              <OrderCard 
                key={order.id} 
                order={order} 
                isSelectable={true}
                isSelected={selectedTodoIds.has(order.id)}
                onSelect={toggleSelect}
              />
            ))
          )}
        </KanbanColumn>
        
        <KanbanColumn title="En Proceso" count={inProcessOrders.length} headerColor="bg-komatsu-yellow text-komatsu-blue shadow-sm">
          {inProcessOrders.map(order => (
            <OrderCard 
              key={order.id} 
              order={order} 
              onClickCard={(o) => setActiveWorkOrder(o)}
            />
          ))}
        </KanbanColumn>

        <KanbanColumn title="Terminado" count={doneOrders.length} headerColor="bg-komatsu-blue text-white shadow-sm">
          {doneOrders.map(order => (
            <OrderCard key={order.id} order={order} />
          ))}
        </KanbanColumn>
      </div>

      <StartModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onConfirm={confirmStart} 
        selectedCount={selectedTodoIds.size}
      />
    </div>
  );
};
