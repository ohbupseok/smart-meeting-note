import React from 'react';

interface HistoryItem {
  id: string;
  timestamp: string;
  preview: string;
  fullReport: string;
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelect: (report: string) => void;
  onClear: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history, onSelect, onClear }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold">생성 기록</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 text-2xl font-bold">&times;</button>
        </div>
        <div className="p-4 overflow-y-auto">
          {history.length === 0 ? (
            <p className="text-center text-slate-500">생성 기록이 없습니다.</p>
          ) : (
            <ul className="space-y-3">
              {history.map((item) => (
                <li key={item.id} className="border p-3 rounded-md hover:bg-slate-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-slate-500">{item.timestamp}</p>
                      <p className="mt-1 text-slate-800 truncate">{item.preview}</p>
                    </div>
                    <button
                      onClick={() => onSelect(item.fullReport)}
                      className="ml-4 px-3 py-1 text-sm font-medium text-indigo-700 bg-indigo-100 rounded-md hover:bg-indigo-200 flex-shrink-0"
                    >
                      불러오기
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {history.length > 0 && (
          <div className="p-4 border-t text-right">
            <button
              onClick={onClear}
              className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100"
            >
              기록 전체 삭제
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
