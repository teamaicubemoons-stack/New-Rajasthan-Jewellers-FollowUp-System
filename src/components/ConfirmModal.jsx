import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, confirmLabel = 'Confirm', danger = true }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 fade-in">
        <div className="flex items-start gap-4">
          <div className={`p-2 rounded-full ${danger ? 'bg-red-50' : 'bg-amber-50'}`}>
            <AlertTriangle size={24} className={danger ? 'text-red-500' : 'text-amber-500'} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-[#1A1A1A] font-['Cormorant_Garamond']">{title}</h3>
            <p className="mt-1 text-sm text-[#6B6560]">{message}</p>
          </div>
          <button onClick={onCancel} className="text-[#9E9890] hover:text-[#1A1A1A] transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm rounded-lg border border-[#D4A017]/40 text-[#B8860B] hover:bg-[#FDF8F0] transition-colors font-['DM_Sans'] cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm rounded-lg text-white transition-colors font-['DM_Sans'] cursor-pointer ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#B8860B] hover:bg-[#9a7009]'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
