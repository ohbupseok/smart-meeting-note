import React from 'react';
import { FormData, ReportStyle } from '../types';
import { MEETING_PURPOSES, REPORT_STYLES } from '../constants';
import { MagicWandIcon, ChartIcon } from './icons';
import { ToneChecker } from './ToneChecker';

interface InputFormProps {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  apiKey: string;
  includeChart: boolean;
  setIncludeChart: (value: boolean) => void;
}

export const InputForm: React.FC<InputFormProps> = ({ formData, setFormData, onSubmit, isLoading, apiKey, includeChart, setIncludeChart }) => {
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStyleChange = (style: ReportStyle) => {
    setFormData(prev => ({ ...prev, reportStyle: style }));
  };

  const updateField = (field: keyof FormData, text: string) => {
      setFormData(prev => ({ ...prev, [field]: text }));
  };

  // 유효성 검사: 이름과 매직 노트만 있으면 됩니다.
  const isFormValid = formData.memberName && formData.magicNote.trim().length > 5;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="memberName" className="block text-sm font-bold text-slate-700 mb-1">구성원 이름</label>
          <input
            type="text"
            id="memberName"
            name="memberName"
            value={formData.memberName}
            onChange={handleChange}
            placeholder="이름 입력"
            className="block w-full px-4 py-3 border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
            required
          />
        </div>
        <div>
          <label htmlFor="purpose" className="block text-sm font-bold text-slate-700 mb-1">면담 목적</label>
          <select
            id="purpose"
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            className="block w-full px-4 py-3 border border-slate-300 bg-white rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
          >
            {MEETING_PURPOSES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
            <label htmlFor="magicNote" className="block text-sm font-bold text-slate-700">
                면담 메모 (Magic Note)
            </label>
            <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-1 rounded-full">
                AI 자동 분석 적용됨 ✨
            </span>
        </div>
        <div className="relative">
            <textarea
                id="magicNote"
                name="magicNote"
                rows={8}
                value={formData.magicNote}
                onChange={handleChange}
                placeholder={`자유롭게 작성하세요. AI가 알아서 정리합니다.
                
예시:
김민준 대리 이번 알파 프로젝트 성과 아주 좋았음 (데이터 분석 역량 굿). 덕분에 프로세스 15% 개선됨. 
근데 업무 몰릴 때 우선순위 헷갈려해서 마감 늦는 경우가 좀 있었음.
다음 분기엔 Asana 같은 툴 써서 일정 관리 좀 타이트하게 하자고 했음.`}
                className="block w-full p-4 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-700 leading-relaxed resize-none"
                required
            ></textarea>
            <div className="absolute bottom-3 right-3">
                 <ToneChecker 
                    text={formData.magicNote} 
                    type="strength" // General Check
                    apiKey={apiKey} 
                    onApply={(text) => updateField('magicNote', text)} 
                 />
            </div>
        </div>
        <p className="mt-2 text-sm text-slate-500">
            * 강점, 개선점, 계획을 구분하지 않아도 됩니다. 생각나는 대로 적어주세요.
        </p>
      </div>

      <div className="pt-2">
        <label className="block text-sm font-bold text-slate-700 mb-3">보고서 스타일</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {REPORT_STYLES.map(style => (
            <button
              key={style.value}
              type="button"
              onClick={() => handleStyleChange(style.value)}
              className={`p-3 border rounded-lg text-left transition-all relative ${formData.reportStyle === style.value ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500 z-10' : 'bg-white border-slate-200 hover:border-slate-300'}`}
            >
              <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold ${formData.reportStyle === style.value ? 'text-indigo-900' : 'text-slate-700'}`}>{style.label}</span>
                  {formData.reportStyle === style.value && <div className="w-2 h-2 rounded-full bg-indigo-500"></div>}
              </div>
              <p className="text-xs text-slate-500 mt-1 line-clamp-1">{style.description}</p>
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
           <div className="flex items-center gap-2">
               <div className="bg-white p-1.5 rounded-full text-indigo-600 border border-indigo-100 shadow-sm">
                  <ChartIcon className="w-4 h-4" />
               </div>
               <div>
                   <span className="text-sm font-bold text-slate-700 block">역량 분석 차트 생성</span>
                   <span className="text-xs text-slate-500">메모 내용을 바탕으로 역량 점수를 시각화합니다.</span>
               </div>
           </div>
           <label className="relative inline-flex items-center cursor-pointer">
              <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={includeChart}
                  onChange={(e) => setIncludeChart(e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
      </div>

      <button
        type="submit"
        disabled={!isFormValid || isLoading}
        className="w-full flex items-center justify-center gap-2 py-4 px-4 border border-transparent rounded-xl shadow-lg text-lg font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-300 disabled:from-slate-300 disabled:to-slate-300 disabled:cursor-not-allowed transform hover:-translate-y-0.5 transition-all"
      >
        <MagicWandIcon className="w-5 h-5" />
        {isLoading ? 'AI가 분석 및 작성 중...' : '스마트 보고서 생성하기'}
      </button>
    </form>
  );
};