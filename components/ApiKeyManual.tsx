import React from 'react';

export const ApiKeyManual: React.FC = () => {
  return (
    <div className="mt-3 p-4 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-700 max-h-60 overflow-y-auto shadow-inner">
      <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
        📘 Google Cloud에서 API 키 발급받기
      </h3>
      <ol className="list-decimal pl-4 space-y-3 leading-relaxed">
        <li>
          <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline font-medium">
            Google Cloud Console
          </a>에 접속합니다.
        </li>
        <li>
          <strong>'프로젝트 만들기 또는 선택'</strong> 버튼을 클릭합니다. 이미 다른 프로젝트가 있다면, 화면처럼 순서대로 클릭해서 새 프로젝트를 만들 수 있습니다.
        </li>
        <li>
          새 프로젝트에서 <strong>'프로젝트 명'</strong>을 입력하고 <strong>'만들기'</strong>를 클릭합니다.
        </li>
        <li>
          프로젝트가 제대로 생성되었는지 좌측 상단의 프로젝트 버튼을 클릭, 방금 생성된 프로젝트 명을 선택한 후 계정이 활성화된 것을 확인하세요.
        </li>
        <li>
          <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline font-medium">
            AI Studio 빌드
          </a>로 이동하여 우측 상단의 <strong>'Switch to API key'</strong> 아이콘을 클릭합니다.
        </li>
        <li>
          <strong>'Create a new key'</strong>를 선택하고 '프로젝트 가져오기'에서 좀 전에 만든 프로젝트를 체크하고 가져오기 합니다.
        </li>
        <li>
          가져온 프로젝트를 선택한 후, 키 이름을 입력하고 <strong>'키 만들기'</strong>를 클릭하세요. (이때 키 값이 바로 보이지 않을 수 있습니다)
        </li>
        <li>
          키 값을 얻기 위해 AI Studio 첫 화면에서 좌측 하단에 <strong>'Get API key'</strong>를 선택하면 보이는 프로젝트 목록 우측에, 복사 아이콘을 클릭하면 키 값이 복사됩니다.
        </li>
      </ol>
      <div className="mt-4 p-3 bg-indigo-50 text-indigo-800 rounded text-xs border border-indigo-100">
        💡 <strong>Tip:</strong> 복사한 키를 위 입력창에 붙여넣고 '연결 테스트'를 진행해주세요.
      </div>
    </div>
  );
};
