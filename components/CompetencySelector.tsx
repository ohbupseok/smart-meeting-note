import React, { useState } from 'react';
import { COMPETENCY_LIBRARY, CompetencyItem } from '../constants';

interface CompetencySelectorProps {
  type: 'strength' | 'improvement';
  onSelect: (text: string) => void;
}

export const CompetencySelector: React.FC<CompetencySelectorProps> = ({ type, onSelect }) => {
  const [activeCategory, setActiveCategory] = useState<string>(COMPETENCY_LIBRARY[0].category);

  const handleTagClick = (item: CompetencyItem) => {
    const text = type === 'strength' ? item.positive : item.constructive;
    onSelect(text);
  };

  return (
    <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-lg animate-fadeIn">
      <div className="flex overflow-x-auto gap-2 pb-3 mb-2 border-b border-slate-200 scrollbar-hide">
        {COMPETENCY_LIBRARY.map((lib) => (
          <button
            key={lib.category}
            onClick={(e) => { e.preventDefault(); setActiveCategory(lib.category); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-colors ${
              activeCategory === lib.category
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
            }`}
          >
            {lib.category}
          </button>
        ))}
      </div>
      
      <div className="flex flex-wrap gap-2">
        {COMPETENCY_LIBRARY.find(c => c.category === activeCategory)?.items.map((item) => (
          <button
            key={item.label}
            onClick={(e) => { e.preventDefault(); handleTagClick(item); }}
            className="group relative px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-md text-slate-700 hover:border-indigo-400 hover:text-indigo-700 hover:shadow-sm transition-all text-left"
            title="클릭하여 입력"
          >
            <span className="font-medium"># {item.label}</span>
            <div className="hidden group-hover:block absolute z-10 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-2bg-gray-900 text-white text-xs rounded shadow-lg pointer-events-none">
                {type === 'strength' ? item.positive : item.constructive}
            </div>
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-400 mt-2 text-right">
        * 키워드를 클릭하면 전문적인 표현이 자동으로 추가됩니다.
      </p>
    </div>
  );
};
