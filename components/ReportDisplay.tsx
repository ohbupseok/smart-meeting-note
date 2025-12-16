import React, { useState, useCallback, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import saveAs from 'file-saver';
import { ClipboardIcon, CheckIcon, SparklesIcon, PdfIcon, WordIcon, PencilIcon, XIcon, RefreshIcon, DiffIcon } from './icons';
import { NotoSansKRFont } from '../lib/NotoSansKRFont';
import { rewriteText, CompetencyScores } from '../services/geminiService';
import { CompetencyChart } from './CompetencyChart';
import { diffWords } from 'diff';

interface ReportDisplayProps {
  reportHistory: string[];
  currentVersionIndex: number;
  onVersionChange: (index: number) => void;
  onRegenerate: (instruction: string) => void;
  onUpdateReport?: (newReport: string) => void;
  isLoading: boolean;
  chartData?: CompetencyScores | null;
}

const parseFormattedText = (text: string) => {
  return text.split(/\*\*(.*?)\*\*/g).map((part, index) => ({
    text: part,
    bold: index % 2 === 1,
  }));
};

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const parsed = parseFormattedText(text);

  return (
    <p className="whitespace-pre-wrap">
      {parsed.map((part, index) =>
        part.bold ? (
          <strong key={index} className="font-bold text-slate-900">{part.text}</strong>
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </p>
  );
};

const DiffView: React.FC<{ oldText: string; newText: string }> = ({ oldText, newText }) => {
  // Use diffWords to find word-level differences
  const changes = diffWords(oldText, newText);

  return (
    <div className="whitespace-pre-wrap">
      {changes.map((part, index) => {
        const colorClass = part.added 
          ? 'bg-green-100 text-green-800' 
          : part.removed 
            ? 'bg-red-100 text-red-800 line-through opacity-70' 
            : 'text-slate-700';
            
        return (
          <span key={index} className={colorClass}>
            {part.value}
          </span>
        );
      })}
    </div>
  );
};

const REGENERATION_OPTIONS = [
  { key: 'concise', label: '더 간결하게', instruction: '현재 보고서 내용을 더 간결하게 요약해줘.' },
  { key: 'professional', label: '더 전문적인 톤으로', instruction: '더욱 전문적이고 공식적인 톤으로 보고서를 재작성해줘.' },
  { key: 'perspective', label: '다른 관점으로 제안', instruction: '구성원의 성장을 돕는 다른 관점의 해결책을 포함해서 다시 제안해줘.' },
];

const findRawRange = (raw: string, search: string) => {
    let start = raw.indexOf(search);
    if (start !== -1) return { start, end: start + search.length };

    const clean = raw.replace(/\*\*/g, '');
    const cleanStart = clean.indexOf(search);
    
    if (cleanStart === -1) return null;
    
    let currentCleanIndex = 0;
    let rawIndex = 0;
    
    while (rawIndex < raw.length && currentCleanIndex < cleanStart) {
        if (raw.substring(rawIndex, 2) === '**') {
            rawIndex += 2;
        } else {
            rawIndex++;
            currentCleanIndex++;
        }
    }
    const finalStart = rawIndex;
    
    let currentCleanLength = 0;
    while (rawIndex < raw.length && currentCleanLength < search.length) {
         if (raw.substring(rawIndex, 2) === '**') {
            rawIndex += 2; 
        } else {
            rawIndex++;
            currentCleanLength++;
        }
    }
    const finalEnd = rawIndex;
    
    return { start: finalStart, end: finalEnd };
}

export const ReportDisplay: React.FC<ReportDisplayProps> = ({ reportHistory, currentVersionIndex, onVersionChange, onRegenerate, onUpdateReport, isLoading, chartData }) => {
  const [isCopied, setIsCopied] = useState(false);
  const reportText = reportHistory[currentVersionIndex] || '';
  
  // Selection / Editing State
  const [selectionMenuPosition, setSelectionMenuPosition] = useState<{ top: number, left: number } | null>(null);
  const [selectedText, setSelectedText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editInstruction, setEditInstruction] = useState('');
  const [isRewriting, setIsRewriting] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Diff State
  const [showDiff, setShowDiff] = useState(false);

  useEffect(() => {
    const handleMouseUp = () => {
        if (showDiff) return; // Disable inline editing in Diff mode

        const selection = window.getSelection();
        if (!selection || selection.isCollapsed) {
            if (!isEditing) setSelectionMenuPosition(null);
            return;
        }

        if (!contentRef.current?.contains(selection.anchorNode)) {
             if (!isEditing) setSelectionMenuPosition(null);
             return;
        }

        const text = selection.toString().trim();
        if (text.length < 2) {
            setSelectionMenuPosition(null);
            return;
        }
        
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setSelectionMenuPosition({ 
            top: rect.bottom + 10, 
            left: rect.left + (rect.width / 2) 
        });
        setSelectedText(text);
        
        if(isEditing) setIsEditing(false); 
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [isEditing, showDiff]);

  const handleRewrite = async () => {
      if (!selectedText || !editInstruction) return;
      
      const apiKey = localStorage.getItem('joylab_api_key');
      if (!apiKey) {
          alert('API Key가 필요합니다.');
          return;
      }

      setIsRewriting(true);
      try {
          const newText = await rewriteText(selectedText, editInstruction, reportText, apiKey);
          
          const range = findRawRange(reportText, selectedText);
          if (range) {
              const updatedReport = reportText.substring(0, range.start) + newText + reportText.substring(range.end);
              if (onUpdateReport) {
                  onUpdateReport(updatedReport);
              }
              setSelectionMenuPosition(null);
              setIsEditing(false);
              setEditInstruction('');
              window.getSelection()?.removeAllRanges();
          } else {
              alert("선택한 텍스트의 원본 위치를 찾을 수 없습니다.");
          }

      } catch (e: any) {
          alert(e.message || "수정에 실패했습니다.");
      } finally {
          setIsRewriting(false);
      }
  };

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(reportText).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  }, [reportText]);

  const handleExportPDF = useCallback(() => {
    const doc = new jsPDF();
    doc.addFileToVFS('NotoSansKR-Regular.ttf', NotoSansKRFont);
    doc.addFont('NotoSansKR-Regular.ttf', 'NotoSansKR', 'normal');
    doc.setFont('NotoSansKR');
    
    // Add Chart Summary if available
    let startY = 15;
    if (chartData) {
        doc.setFontSize(14);
        doc.setFont('NotoSansKR', 'bold');
        doc.text("역량 분석 요약", 15, startY);
        startY += 8;
        doc.setFontSize(10);
        doc.setFont('NotoSansKR', 'normal');
        
        // Simple text summary of scores for PDF
        const scoreText = `업무성과: ${chartData.performance}, 소통: ${chartData.communication}, 주도성: ${chartData.initiative}, 문제해결: ${chartData.problemSolving}, 성장잠재력: ${chartData.growthPotential}`;
        doc.text(scoreText, 15, startY);
        startY += 6;
        doc.text(`분석: ${chartData.summary}`, 15, startY, { maxWidth: 180 });
        startY += 15;
    }

    doc.setFontSize(11);
    const parsed = parseFormattedText(reportText);
    const lines = parsed.reduce((acc, part) => {
        const textLines = doc.splitTextToSize(part.text, 180);
        return acc.concat(textLines.map((line: string) => ({ text: line, bold: part.bold })));
    }, [] as { text: string, bold: boolean }[]);

    lines.forEach(line => {
      if (startY > 280) {
        doc.addPage();
        startY = 15;
      }
      doc.setFont('NotoSansKR', line.bold ? 'bold' : 'normal');
      doc.text(line.text, 15, startY);
      startY += 7;
    });

    doc.save('performance_report.pdf');
  }, [reportText, chartData]);

  const handleExportWord = useCallback(() => {
    let children = [];

    // Add Chart Summary if available
    if (chartData) {
         children.push(new Paragraph({
             children: [new TextRun({ text: "역량 분석 요약", bold: true, size: 28 })]
         }));
         children.push(new Paragraph({
             children: [new TextRun({ 
                 text: `업무성과: ${chartData.performance} | 소통: ${chartData.communication} | 주도성: ${chartData.initiative} | 문제해결: ${chartData.problemSolving} | 성장잠재력: ${chartData.growthPotential}`,
                 size: 22 
             })]
         }));
         children.push(new Paragraph({
             children: [new TextRun({ text: chartData.summary, size: 22, italics: true })]
         }));
         children.push(new Paragraph({ text: "" })); // spacer
    }

    const paragraphs = reportText.split('\n').map(line => {
      if (line.trim() === '') {
        return new Paragraph({ children: [new TextRun("")] });
      }
      const parts = line.split(/(\*\*.*?\*\*)/g).filter(part => part);
      const lineChildren = parts.map(part => {
        const isBold = part.startsWith('**') && part.endsWith('**');
        const text = isBold ? part.slice(2, -2) : part;
        return new TextRun({ text: text, bold: isBold, font: "맑은 고딕", size: 22 });
      });
      return new Paragraph({ children: lineChildren });
    });

    children = [...children, ...paragraphs];

    const doc = new Document({
      sections: [{ properties: {}, children }],
    });
    
    Packer.toBlob(doc).then(blob => {
      saveAs(blob, "performance_report.docx");
    });
  }, [reportText, chartData]);


  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200 relative">
      <div className="flex justify-between items-start mb-4 pb-4 border-b border-slate-200 gap-4">
        <h2 className="text-xl font-bold text-slate-800">생성된 보고서</h2>
        <div className="flex flex-wrap gap-2 justify-end flex-shrink-0">
          <button onClick={handleExportPDF} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"><PdfIcon /> PDF</button>
          <button onClick={handleExportWord} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"><WordIcon /> Word</button>
          <button onClick={handleCopy} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors">
            {isCopied ? <><CheckIcon /> 복사 완료!</> : <><ClipboardIcon /> 복사</>}
          </button>
        </div>
      </div>
      
      {/* Controls: Version Tabs and Diff Toggle */}
      <div className="mb-4 flex flex-col sm:flex-row justify-between items-end sm:items-center gap-3 border-b border-slate-200 pb-2">
         {reportHistory.length > 1 ? (
            <div className="flex overflow-x-auto">
                {reportHistory.map((_, index) => (
                <button key={index} onClick={() => onVersionChange(index)} className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 whitespace-nowrap ${currentVersionIndex === index ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}>
                    버전 {index + 1}
                </button>
                ))}
            </div>
         ) : <div></div>}

         <div className="flex items-center">
             <label className="flex items-center gap-2 cursor-pointer select-none">
                 <span className={`text-sm font-medium transition-colors ${showDiff ? 'text-indigo-600' : 'text-slate-500'}`}>
                    변경 비교 (Diff)
                 </span>
                 <div className="relative">
                     <input type="checkbox" checked={showDiff} onChange={(e) => setShowDiff(e.target.checked)} className="sr-only" />
                     <div className={`block w-10 h-6 rounded-full transition-colors ${showDiff ? 'bg-indigo-600' : 'bg-slate-300'}`}></div>
                     <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${showDiff ? 'transform translate-x-4' : ''}`}></div>
                 </div>
             </label>
         </div>
      </div>

      {/* Chart Visualization Area (Hide when diffing to reduce noise) */}
      {chartData && !showDiff && (
          <div className="mb-6 flex justify-center animate-fadeIn">
              <CompetencyChart scores={chartData} />
          </div>
      )}

      {/* Report Content */}
      <div 
        ref={contentRef}
        className="prose prose-slate max-w-none text-slate-700 leading-relaxed space-y-4 min-h-[300px]"
      >
        {isLoading && reportHistory.length > 0 ? (
            <div className="absolute inset-0 bg-white/70 flex justify-center items-center backdrop-blur-sm rounded-2xl z-10">
                <div className="flex items-center gap-2 text-slate-600"><div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>재생성 중...</div>
            </div>
        ) : null}

        {showDiff ? (
            currentVersionIndex > 0 ? (
                <DiffView 
                    oldText={reportHistory[currentVersionIndex - 1]} 
                    newText={reportHistory[currentVersionIndex]} 
                />
            ) : (
                <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                    <DiffIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>비교할 이전 버전이 없습니다.<br/>보고서를 수정하거나 재생성한 후 확인해주세요.</p>
                </div>
            )
        ) : (
            <FormattedText text={reportText} />
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <h3 className="flex items-center gap-2 text-md font-semibold text-slate-700 flex-shrink-0">
              <SparklesIcon /> 보고서 개선하기:
            </h3>
            <div className="flex flex-wrap justify-start gap-2">
              {REGENERATION_OPTIONS.map(option => (
                <button key={option.key} onClick={() => onRegenerate(option.instruction)} disabled={isLoading} className="px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-50 rounded-full hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-all">
                  {option.label}
                </button>
              ))}
            </div>
        </div>
      </div>

      {/* Floating AI Edit Menu (Disabled in Diff Mode) */}
      {!showDiff && selectionMenuPosition && (
          <div 
            className="fixed z-50 bg-white rounded-lg shadow-xl border border-indigo-100 animate-fadeIn p-1 flex flex-col gap-2 min-w-[300px]"
            style={{ 
                top: Math.min(selectionMenuPosition.top, window.innerHeight - 200),
                left: Math.max(10, Math.min(selectionMenuPosition.left - 150, window.innerWidth - 320))
            }}
          >
              {!isEditing ? (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-violet-500 rounded-md hover:from-indigo-600 hover:to-violet-600 transition-all shadow-md"
                  >
                      <PencilIcon className="w-4 h-4" />
                      AI로 선택 영역 수정하기
                  </button>
              ) : (
                  <div className="p-3">
                      <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold text-slate-500 uppercase">AI Partial Edit</span>
                          <button onClick={() => { setSelectionMenuPosition(null); setIsEditing(false); }} className="text-slate-400 hover:text-slate-600">
                              <XIcon className="w-4 h-4" />
                          </button>
                      </div>
                      <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded mb-3 max-h-20 overflow-y-auto italic border border-slate-100">
                          "{selectedText}"
                      </div>
                      
                      <div className="flex gap-2 mb-3">
                          {['더 부드럽게', '더 구체적으로', '더 간결하게'].map(opt => (
                              <button 
                                key={opt} 
                                onClick={() => setEditInstruction(opt)}
                                className={`px-2 py-1 text-xs rounded border transition-colors ${editInstruction === opt ? 'bg-indigo-100 border-indigo-300 text-indigo-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                              >
                                  {opt}
                              </button>
                          ))}
                      </div>

                      <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={editInstruction}
                            onChange={(e) => setEditInstruction(e.target.value)}
                            placeholder="수정 요청 사항을 입력하세요..."
                            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            onKeyDown={(e) => e.key === 'Enter' && handleRewrite()}
                          />
                          <button 
                            onClick={handleRewrite}
                            disabled={isRewriting || !editInstruction}
                            className="bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
                          >
                              {isRewriting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <RefreshIcon className="w-4 h-4" />}
                          </button>
                      </div>
                  </div>
              )}
          </div>
      )}
    </div>
  );
};
