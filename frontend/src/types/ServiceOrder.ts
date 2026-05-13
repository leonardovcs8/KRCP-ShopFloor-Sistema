export interface ServiceOrder {
  id: string;
  code: string;
  status: 'TODO' | 'IN-PROCESS' | 'DONE';
  currentStage: string | null;
}
