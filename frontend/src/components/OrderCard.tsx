import React from 'react';
import type { ServiceOrder } from '../types/ServiceOrder';

interface OrderCardProps {
  order: ServiceOrder;
  isSelectable?: boolean;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onClickCard?: (order: ServiceOrder) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, isSelectable, isSelected, onSelect, onClickCard }) => {
  return (
    <div 
      className={`p-4 mb-3 rounded-lg border shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group ${
        isSelected 
          ? 'bg-blue-50/50 ring-2 ring-komatsu-blue border-komatsu-blue' 
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`} 
      onClick={() => {
        if (isSelectable && onSelect) {
          onSelect(order.id);
        } else if (onClickCard) {
          onClickCard(order);
        }
      }}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-3">
          {isSelectable && (
            <input 
              type="checkbox" 
              className="w-5 h-5 rounded border-slate-300 bg-white text-komatsu-blue focus:ring-komatsu-blue focus:ring-offset-white pointer-events-none"
              checked={isSelected}
              readOnly
            />
          )}
          <span className="font-bold text-slate-800 group-hover:text-komatsu-blue transition-colors">{order.code}</span>
        </div>
        {order.currentStage && (
          <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-blue-50 text-komatsu-blue border border-blue-200">
            {order.currentStage}
          </span>
        )}
      </div>
      <div className="text-xs text-slate-500 font-medium">
        ID: {order.id}
      </div>
    </div>
  );
};
