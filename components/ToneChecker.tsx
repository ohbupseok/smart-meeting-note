import React, { useState } from 'react';
import { analyzeTone } from '../services/geminiService';
import { ActivityIcon, SparklesIcon, CheckIcon } from './icons';

interface ToneCheckerProps {
  text: string;
  type: 'strength' | 'improvement';
  apiKey: string;
  onApply: (refinedText: string) => void;
}

export const ToneChecker: React.FC<ToneCheckerProps> = ({ text, type, apiKey, onApply }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ score: number; advice: string; refined: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    if (!text || text.length < 5) {
        setError('분석할 내용이 너무 짧습니다.');
        setTimeout(() => setError(null), 3000);
        return;
    }
    if (!apiKey) {
        setError('API Key가 필요합니다.');
        setTimeout(() => setError(null), 3000);
        return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeTone(text, type, apiKey);
      setResult(data);
    } catch (e) {
      setError('분석 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreBarColor = (score: number) => {
      if (score >= 80) return 'bg-green-500';
      if (score >= 50) return 'bg-amber-500';
      return 'bg-red-500';
  };

  return (
    <div className="mt-2">
      {!result && !loading && (
          <div className="flex justify-end">
            <button
                type="button"
                onClick={handleCheck}
                className="text-xs flex items-center gap-1 text-slate-500 hover:text-indigo-600 transition-colors px-2 py-1 rounded hover:bg-slate-100"
            >
                <ActivityIcon className="w-3 h-3" />
                AI 톤앤매너 진단
            </button>
          </div>
      )}

      {error && <p className="text-xs text-red-500 text-right mt-1">{error}</p>}

      {loading && (
          <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-2 text-sm text-slate-600 animate-pulse">
              <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              전문가 관점에서 분석 중입니다...
          </div>
      )}

      {result && (
        <div className={`mt-2 p-4 rounded-lg border ${getScoreColor(result.score)} transition-all duration-500 ease-in-out`}>
            <div className="flex justify-between items-start mb-2">
                <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-wider opacity-80">Tone Score</span>
                    <span className="text-2xl font-bold">{result.score}<span className="text-sm font-normal opacity-70">/100</span></span>
                </div>
                <button onClick={() => setResult(null)} className="text-xs opacity-50 hover:opacity-100">&times; 닫기</button>
            </div>
            
            {/* Score Bar */}
            <div className="w-full h-1.5 bg-gray-200 rounded-full mb-3 overflow-hidden">
                <div className={`h-full ${getScoreBarColor(result.score)}`} style={{ width: `${result.score}%` }}></div>
            </div>

            <p className="text-sm font-medium mb-3 flex items-start gap-1">
                <span className="mt-0.5">💡</span> {result.advice}
            </p>

            {result.refined && result.refined !== text && (
                <div className="bg-white/60 p-3 rounded border border-black/5 mt-2">
                    <p className="text-xs text-gray-500 mb-1 font-semibold">AI 추천 수정안:</p>
                    <p className="text-sm text-gray-800 italic">"{result.refined}"</p>
                    <button
                        type="button"
                        onClick={() => { onApply(result.refined); setResult(null); }}
                        className="mt-2 w-full flex items-center justify-center gap-1 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded shadow-sm transition-colors"
                    >
                        <SparklesIcon className="w-3 h-3" />
                        추천 문구로 교체하기
                    </button>
                </div>
            )}
        </div>
      )}
    </div>
  );
};
