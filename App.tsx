import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FormData } from './types';
import { generateReport, analyzeCompetency, CompetencyScores } from './services/geminiService';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { ReportDisplay } from './components/ReportDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { HistoryModal } from './components/HistoryModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { SAMPLE_REPORT_TEXT } from './constants';
import Footer from './components/Footer';

const INITIAL_FORM_DATA: FormData = {
  memberName: '',
  purpose: '성과 리뷰',
  magicNote: '',
  strengths: '',
  improvements: '',
  plan: '',
  reportStyle: '정형 보고서 (HR 제출용)',
};

interface HistoryItem {
  id: string;
  timestamp: string;
  preview: string;
  fullReport: string;
}

function App() {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [reportHistory, setReportHistory] = useState<string[]>([SAMPLE_REPORT_TEXT]);
  const [currentVersionIndex, setCurrentVersionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationHistory, setGenerationHistory] = useState<HistoryItem[]>([]);
  
  // Chart & Visual Analytics
  const [includeChart, setIncludeChart] = useState(true);
  const [chartData, setChartData] = useState<CompetencyScores | null>(null);
  
  // Modals & Settings
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Load History
    try {
      const savedHistory = localStorage.getItem('generationHistory');
      if (savedHistory) {
        setGenerationHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
    }

    // Load API Key
    const savedKey = localStorage.getItem('joylab_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    } else {
        setTimeout(() => setIsSettingsOpen(true), 500);
    }
  }, []);

  const saveHistory = (history: HistoryItem[]) => {
    try {
      localStorage.setItem('generationHistory', JSON.stringify(history));
    } catch (e) {
      console.error("Failed to save history to localStorage", e);
    }
  }

  const handleGenerate = useCallback(async (data: FormData, instruction?: string) => {
    if (!apiKey) {
        setIsSettingsOpen(true);
        setError("API Key 설정이 필요합니다.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setChartData(null); // Reset chart for new generation
    
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    try {
      // Parallel execution if chart is requested
      const promises: Promise<any>[] = [generateReport(data, apiKey, instruction, signal)];
      
      if (includeChart && !instruction) { // Only generate chart on fresh generation
          promises.push(analyzeCompetency(data, apiKey));
      }

      const results = await Promise.all(promises);
      const report = results[0];
      const scores = results[1] as CompetencyScores | undefined;

      if (signal.aborted) return;
      
      const newHistory = instruction ? [...reportHistory, report] : [report];
      setReportHistory(newHistory);
      setCurrentVersionIndex(newHistory.length - 1);
      
      if (scores) {
          setChartData(scores);
      }
      
      if (!instruction) {
        const newHistoryItem: HistoryItem = {
          id: new Date().toISOString(),
          timestamp: new Date().toLocaleString('ko-KR'),
          preview: `${data.memberName}님의 ${data.purpose} 보고서`,
          fullReport: report,
        };
        const updatedGenerationHistory = [newHistoryItem, ...generationHistory];
        setGenerationHistory(updatedGenerationHistory);
        saveHistory(updatedGenerationHistory);
      }

    } catch (e: any) {
      if (e.message !== '보고서 생성이 취소되었습니다.') {
         setError(e.message || 'An unknown error occurred.');
         if (e.message?.includes('API Key')) {
            setIsSettingsOpen(true);
         }
      }
    } finally {
      if (!signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [reportHistory, generationHistory, apiKey, includeChart]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleGenerate(formData);
  };

  const handleRegenerate = (instruction: string) => {
    handleGenerate(formData, instruction);
  };

  const handleUpdateReport = (newReport: string) => {
    const newHistory = [...reportHistory, newReport];
    setReportHistory(newHistory);
    setCurrentVersionIndex(newHistory.length - 1);
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
    setError(null);
  };

  const handleVersionChange = (index: number) => {
    setCurrentVersionIndex(index);
  };

  const handleSelectHistory = (report: string) => {
    setReportHistory([report]);
    setCurrentVersionIndex(0);
    setIsHistoryModalOpen(false);
  };

  const handleClearHistory = () => {
    if(window.confirm('정말로 모든 생성 기록을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      setGenerationHistory([]);
      saveHistory([]);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Header onOpenSettings={() => setIsSettingsOpen(true)} hasKey={!!apiKey} />
        
        <main className="mt-8 md:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200 relative">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">1. 면담 메모 입력</h2>
              <button 
                onClick={() => setIsHistoryModalOpen(true)}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                생성 기록 보기
              </button>
            </div>
            <InputForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              apiKey={apiKey}
              includeChart={includeChart}
              setIncludeChart={setIncludeChart}
            />
          </div>
          <div className="lg:sticky top-8">
            {isLoading && reportHistory.length <= 1 && reportHistory[0] === SAMPLE_REPORT_TEXT ? (
              <LoadingSpinner onCancel={handleCancel} />
            ) : (
              <ReportDisplay
                reportHistory={reportHistory}
                currentVersionIndex={currentVersionIndex}
                onVersionChange={handleVersionChange}
                onRegenerate={handleRegenerate}
                onUpdateReport={handleUpdateReport}
                isLoading={isLoading}
                chartData={chartData}
              />
            )}
            {error && <p className="text-red-500 mt-4 text-center font-medium bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
          </div>
        </main>
        
        <Footer />
      </div>
      
      <HistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        history={generationHistory}
        onSelect={handleSelectHistory}
        onClear={handleClearHistory}
      />
      
      <ApiKeyModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        setApiKey={setApiKey}
      />
    </div>
  );
}

export default App;