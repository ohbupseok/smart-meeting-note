import React from 'react';
import { SettingsIcon } from './icons';

interface HeaderProps {
    onOpenSettings: () => void;
    hasKey: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, hasKey }) => {
  return (
    <header className="relative text-center">
      <div className="absolute right-0 top-0">
        <button
            onClick={onOpenSettings}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-full transition-all shadow-sm border ${
                hasKey 
                ? 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-indigo-600' 
                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 animate-pulse'
            }`}
            title="API Key 설정"
        >
            <SettingsIcon className="w-4 h-4" />
            {hasKey ? '설정' : '키 설정 필요'}
        </button>
      </div>
      <div className="inline-flex items-center justify-center gap-2 mb-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider">
        Diet Version
      </div>
      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
        JoyLab 스마트 면담 노트
      </h1>
      <p className="mt-3 text-lg text-slate-600 max-w-2xl mx-auto">
        두서없는 메모만 남기세요. <br className="md:hidden"/>구조화된 성과 보고서는 AI가 완성합니다.
      </p>
    </header>
  );
};