import React, { useState, useEffect } from 'react';
import { LOADING_STEPS, LOADING_TIPS } from '../constants';

interface LoadingSpinnerProps {
    onCancel: () => void;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ onCancel }) => {
  const [displayText, setDisplayText] = useState(LOADING_STEPS[0]);
  
  useEffect(() => {
    let stepIndex = 0;
    const stepInterval = setInterval(() => {
      stepIndex++;
      if (stepIndex < LOADING_STEPS.length) {
        setDisplayText(LOADING_STEPS[stepIndex]);
      } else {
        clearInterval(stepInterval);
        // After steps, start showing tips
        let tipIndex = Math.floor(Math.random() * LOADING_TIPS.length);
        setDisplayText(LOADING_TIPS[tipIndex]);
        const tipInterval = setInterval(() => {
          tipIndex = (tipIndex + 1) % LOADING_TIPS.length;
          setDisplayText(LOADING_TIPS[tipIndex]);
        }, 3000);

        return () => clearInterval(tipInterval);
      }
    }, 2000);

    return () => clearInterval(stepInterval);
  }, []);

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200 h-full flex flex-col justify-center items-center">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-indigo-200 rounded-full"></div>
        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
      </div>
      <p className="mt-6 text-slate-600 text-center max-w-xs">{displayText}</p>
      <button 
        onClick={onCancel}
        className="mt-6 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
      >
        취소
      </button>
    </div>
  );
};