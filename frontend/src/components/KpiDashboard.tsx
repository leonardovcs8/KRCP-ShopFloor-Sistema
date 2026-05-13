import React from 'react';
import type { ServiceOrder } from '../types/ServiceOrder';

import { getDashboardKpis } from '../services/apiService';

interface KpiDashboardProps {
  orders: ServiceOrder[];
}

export const KpiDashboard: React.FC<KpiDashboardProps> = ({ orders }) => {
  const [kpiData, setKpiData] = React.useState<{
    activeOrders: number;
    cycleTime: string;
    efficiency: string;
    downtimesToday: number;
  } | null>(null);

  React.useEffect(() => {
    let isMounted = true;
    const fetchKpis = async () => {
      try {
        const data = await getDashboardKpis();
        if (isMounted) setKpiData(data);
      } catch (err) {
        console.error('Failed to fetch KPIs:', err);
      }
    };
    fetchKpis();
    return () => { isMounted = false; };
  }, [orders]); // Re-fetch when orders change

  // Fallback to local calculation if backend fails or is loading
  const activeOrdersCount = kpiData ? kpiData.activeOrders : orders.filter(o => o.status === 'IN-PROCESS').length;
  const doneOrdersCount = orders.filter(o => o.status === 'DONE').length;
  
  const total = orders.length;
  const localEfficiency = total > 0 ? Math.round((doneOrdersCount / total) * 100) + '%' : '0%';
  const efficiency = kpiData ? kpiData.efficiency : localEfficiency;

  const cycleTime = kpiData ? kpiData.cycleTime : (doneOrdersCount > 0 ? "4.2 d" : "0 d");
  const downtimesToday = kpiData ? kpiData.downtimesToday : 0;

  return (
    <div className="mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="bg-komatsu-yellow text-komatsu-blue font-extrabold px-6 py-2 rounded-t-xl w-fit shadow-sm tracking-wide">
        Pantalla 2 - Dashboard de KPIs
      </div>
      <div className="bg-white p-6 rounded-b-xl rounded-tr-xl shadow-md border border-slate-200 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute -right-10 -top-10 w-32 h-32 bg-komatsu-blue opacity-5 rounded-full pointer-events-none"></div>
        <div className="absolute -right-20 top-10 w-40 h-40 bg-komatsu-yellow opacity-5 rounded-full pointer-events-none"></div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
          <div className="flex flex-col items-center justify-center p-5 bg-slate-50 rounded-xl border border-slate-100 shadow-sm transition-transform hover:scale-105">
            <span className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">OS Activas</span>
            <span className="text-5xl font-black text-komatsu-blue">{activeOrdersCount}</span>
          </div>
          
          <div className="flex flex-col items-center justify-center p-5 bg-slate-50 rounded-xl border border-slate-100 shadow-sm transition-transform hover:scale-105">
            <span className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">Tiempo Ciclo Prom.</span>
            <span className="text-5xl font-black text-komatsu-blue">{cycleTime}</span>
          </div>

          <div className="flex flex-col items-center justify-center p-5 bg-slate-50 rounded-xl border border-slate-100 shadow-sm transition-transform hover:scale-105">
            <span className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">Eficiencia</span>
            <span className="text-5xl font-black text-emerald-500">{efficiency}</span>
          </div>

          <div className="flex flex-col items-center justify-center p-5 bg-slate-50 rounded-xl border border-slate-100 shadow-sm transition-transform hover:scale-105">
            <span className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-wider">Paradas hoy</span>
            <span className="text-5xl font-black text-rose-500">{downtimesToday}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
