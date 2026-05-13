import type { ServiceOrder } from '../types/ServiceOrder';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const getServiceOrders = async (): Promise<ServiceOrder[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/ServiceOrder/kanban`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data.map((item: any) => ({
      ...item,
      id: item.serviceOrderId || item.id
    }));
  } catch (error) {
    console.error('Failed to fetch service orders:', error);
    // Returning mock data to keep the UI functional while backend is not connected
    return [
      { id: '1', code: 'OS-1001', status: 'TODO', currentStage: null },
      { id: '2', code: 'OS-1002', status: 'TODO', currentStage: null },
      { id: '3', code: 'OS-1003', status: 'IN-PROCESS', currentStage: 'DESARME' },
      { id: '4', code: 'OS-1004', status: 'DONE', currentStage: 'ARMADO' },
    ];
  }
};

export const getDashboardKpis = async (): Promise<any> => {
  const response = await fetch(`${API_BASE_URL}/ServiceOrder/kpis`);
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return await response.json();
};

export const getServiceOrderById = async (id: string): Promise<any> => {
  const response = await fetch(`${API_BASE_URL}/ServiceOrder/${id}`);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return await response.json();
};

export const updateOrderStatus = async (id: string, newStatus: string, stage?: string): Promise<ServiceOrder> => {
  try {
    const response = await fetch(`${API_BASE_URL}/ServiceOrder/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newStatus),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Failed to update service order ${id}:`, error);
    // Returning mock successful response
    return { id, code: `OS-MOCK`, status: newStatus as any, currentStage: stage || null };
  }
};

export const rescheduleOrder = async (id: string, reasonText: string): Promise<any> => {
  const response = await fetch(`${API_BASE_URL}/ServiceOrder/${id}/reschedule`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ reasonText }),
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return await response.json();
};

export const startDowntime = async (id: string, reasonId: number): Promise<any> => {
  const response = await fetch(`${API_BASE_URL}/ServiceOrder/${id}/downtime/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ downtimeReasonId: reasonId }),
  });
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return await response.json();
};

export const stopDowntime = async (id: string): Promise<any> => {
  const response = await fetch(`${API_BASE_URL}/ServiceOrder/${id}/downtime/stop`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return await response.json();
};

export const getAiDiagnostic = async (orderId: number | string, symptom: string): Promise<{ aiSuggestion: string }> => {
  const response = await fetch(`${API_BASE_URL}/ServiceOrder/${orderId}/diagnostic`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputSymptom: symptom }),
  });
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  return await response.json();
};
