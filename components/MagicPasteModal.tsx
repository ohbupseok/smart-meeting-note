import React, { useState } from 'react';
import { parseMagicNote } from '../services/geminiService';
import { MagicWandIcon, SparklesIcon } from './icons';

interface MagicPasteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: { strengths: string; improvements: string; plan: string }) => void;
  apiKey: string;
}

export const MagicPasteModal: React.FC<MagicPasteModalProps> = ({ isOpen, onClose, onConfirm, apiKey }) => {
  const [note, setNote] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    if (!note.trim()) {
      setError("내용을 입력해주세요.");
      return;
    }
    if (!apiKey) {
      setError("API Key 설정을 먼저 완료해주세요.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await parseMagicNote(note, apiKey);
      onConfirm(result);
      setNote(''); // Clear after success
      onClose();
    } catch (e: any) {
      setError(e.message || "분석 중 오류가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
        <div className="p-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <MagicWandIcon className="w-5 h-5" />
            매직 노트 (Magic Paste)
          </h2>
          <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-1 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6 flex-1 overflow-y-auto">
          <p className="text-slate-600 mb-4 text-sm leading-relaxed">
            메모장, 슬랙, 이메일 등에 적어둔 <strong>두서없는 메모</strong>를 그대로 붙여넣으세요.<br/>
            AI가 내용을 분석하여 <strong>강점, 개선점, 실행 계획</strong>으로 자동 분류해 줍니다.
          </p>
          
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="예시:
김민준 팀원 이번 프로젝트 데이터 분석 정말 잘했음. 덕분에 의사결정 빨라짐. 
근데 업무가 몰릴 때 우선순위를 잘 못 정하는 것 같아서 마감이 좀 늦어짐.
다음 분기에는 Asana 같은 툴 써보라고 해야겠음."
            className="w-full h-48 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none text-slate-700 placeholder-slate-400"
          ></textarea>

          {error && (
            <div className="mt-3 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-100 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}
        </div>
        
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">
                취소
            </button>
            <button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing}
                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-md disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all"
            >
                {isAnalyzing ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        분석 중...
                    </>
                ) : (
                    <>
                        <SparklesIcon className="w-4 h-4" />
                        분석 및 자동 입력
                    </>
                )}
            </button>
        </div>
      </div>
    </div>
  );
};
