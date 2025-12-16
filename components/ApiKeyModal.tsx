import React, { useState, useRef } from 'react';
import { validateApiKey } from '../services/geminiService';
import { CheckIcon } from './icons';
import { ApiKeyManual } from './ApiKeyManual';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  setApiKey: (key: string) => void;
}

// Simple XOR encryption/decryption for file storage (Obfuscation)
// In a real-world scenario, you might want to use Web Crypto API for stronger encryption.
const encrypt = (text: string, pass: string) => {
    let result = '';
    for (let i = 0; i < text.length; i++) {
        result += String.fromCharCode(text.charCodeAt(i) ^ pass.charCodeAt(i % pass.length));
    }
    return btoa(result);
};

const decrypt = (encoded: string, pass: string) => {
    try {
        const text = atob(encoded);
        let result = '';
        for (let i = 0; i < text.length; i++) {
            result += String.fromCharCode(text.charCodeAt(i) ^ pass.charCodeAt(i % pass.length));
        }
        return result;
    } catch (e) {
        return null;
    }
};

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, apiKey, setApiKey }) => {
  const [inputKey, setInputKey] = useState(apiKey);
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [statusMsg, setStatusMsg] = useState('');
  const [isManualOpen, setIsManualOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!inputKey) {
        setStatus('error');
        setStatusMsg('API Key를 입력해주세요.');
        return;
    }
    setStatus('testing');
    setStatusMsg('연결 테스트 중...');
    
    const isValid = await validateApiKey(inputKey);
    
    if (isValid) {
        setStatus('success');
        setStatusMsg('연결 성공! 사용 가능한 키입니다.');
    } else {
        setStatus('error');
        setStatusMsg('연결 실패. API Key를 확인해주세요.');
    }
  };

  const handleSave = () => {
    if (!inputKey) {
        alert("API Key를 입력해주세요.");
        return;
    }
    setApiKey(inputKey);
    localStorage.setItem('joylab_api_key', inputKey);
    onClose();
  };

  const handleExport = () => {
      if (!inputKey) {
          alert('저장할 API Key가 없습니다.');
          return;
      }
      const password = prompt("파일 암호화를 위한 비밀번호를 입력하세요 (선택 사항, 빈 칸일 경우 기본 보안 적용):");
      const passToUse = password || "joylab_default_secret";
      
      const encrypted = encrypt(inputKey, passToUse);
      const blob = new Blob([encrypted], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gemini_api_key.key';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          const content = event.target?.result as string;
          if (content) {
              const password = prompt("파일 복호화를 위한 비밀번호를 입력하세요 (비밀번호 없이 저장했다면 그냥 확인):");
              const passToUse = password || "joylab_default_secret";
              
              const decrypted = decrypt(content.trim(), passToUse);
              if (decrypted && decrypted.startsWith('AIza')) { // Gemini keys start with AIza usually
                  setInputKey(decrypted);
                  setStatus('success');
                  setStatusMsg('키를 성공적으로 불러왔습니다.');
              } else if (decrypted) {
                   // Fallback for non-standard keys or incorrect password resulting in garbage but not failing
                   setInputKey(decrypted);
                   setStatus('idle');
                   setStatusMsg('키를 불러왔습니다. 테스트를 진행해주세요.');
              } else {
                  setStatus('error');
                  setStatusMsg('복호화 실패. 비밀번호가 틀렸거나 파일이 손상되었습니다.');
              }
          }
      };
      reader.readAsText(file);
      // Reset input
      e.target.value = '';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="p-6 bg-slate-800 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            🔑 API Key 설정
          </h2>
          <p className="text-slate-300 text-sm mt-1">Google Gemini API Key를 입력하세요.</p>
        </div>
        
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Google Gemini API Key</label>
                <input
                    type="password"
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    placeholder="AIza..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-slate-900"
                />
                 <div className="flex justify-between items-start mt-2">
                    <p className="text-xs text-slate-500">
                        키는 서버로 전송되지 않으며 브라우저에만 저장됩니다.
                        <br />
                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                            API Key 발급 바로가기 &rarr;
                        </a>
                    </p>
                    <button
                        onClick={() => setIsManualOpen(!isManualOpen)}
                        className="text-xs px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded transition-colors font-medium"
                    >
                        {isManualOpen ? '가이드 닫기' : '발급 방법 보기'}
                    </button>
                 </div>
                 
                 {isManualOpen && <ApiKeyManual />}
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2">
                    {status === 'success' && <span className="text-green-600"><CheckIcon /></span>}
                    <span className={`text-sm ${status === 'error' ? 'text-red-600' : status === 'success' ? 'text-green-700' : 'text-slate-600'}`}>
                        {statusMsg || '키 입력 후 연결 테스트를 진행하세요.'}
                    </span>
                </div>
                <button
                    onClick={handleTestConnection}
                    disabled={status === 'testing'}
                    className="px-3 py-1 text-sm bg-white border border-slate-300 rounded hover:bg-slate-50 text-slate-700 transition-colors"
                >
                    {status === 'testing' ? '확인 중...' : '연결 테스트'}
                </button>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
                 <div className="grid grid-cols-2 gap-3">
                     <button onClick={handleExport} className="flex justify-center items-center gap-1 px-3 py-2 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors">
                        💾 PC에 저장 (암호화)
                     </button>
                     <button onClick={handleImportClick} className="flex justify-center items-center gap-1 px-3 py-2 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors">
                        📂 PC에서 불러오기
                     </button>
                     <input type="file" ref={fileInputRef} className="hidden" accept=".key,.txt" onChange={handleFileChange} />
                 </div>
            </div>
        </div>
        
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">
                닫기
            </button>
            <button 
                onClick={handleSave} 
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-sm"
            >
                저장 및 적용
            </button>
        </div>
      </div>
    </div>
  );
};
