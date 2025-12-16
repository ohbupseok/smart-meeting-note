import React from 'react';
import { CompetencyScores } from '../services/geminiService';

interface CompetencyChartProps {
  scores: CompetencyScores;
}

export const CompetencyChart: React.FC<CompetencyChartProps> = ({ scores }) => {
  if (!scores) return null;

  const width = 300;
  const height = 240; // Increased height for labels
  const centerX = width / 2;
  const centerY = height / 2; // Center based on height
  const radius = 80;
  
  const categories = [
    { key: 'performance', label: '업무 성과', value: scores.performance },
    { key: 'communication', label: '소통 능력', value: scores.communication },
    { key: 'initiative', label: '주도성', value: scores.initiative },
    { key: 'problemSolving', label: '문제 해결', value: scores.problemSolving },
    { key: 'growthPotential', label: '성장 잠재력', value: scores.growthPotential },
  ];

  const total = categories.length;
  const angleStep = (Math.PI * 2) / total;

  // Helper to calculate coordinates
  const getCoordinates = (index: number, value: number, max: number) => {
    const angle = index * angleStep - Math.PI / 2; // Start from top
    const r = (value / max) * radius;
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;
    return { x, y };
  };

  // Background grid polygons (levels 2, 4, 6, 8, 10)
  const renderGrid = () => {
    const levels = [2, 4, 6, 8, 10];
    return levels.map((level) => {
      const points = categories.map((_, i) => {
        const { x, y } = getCoordinates(i, level, 10);
        return `${x},${y}`;
      }).join(' ');
      return (
        <polygon
          key={level}
          points={points}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="1"
        />
      );
    });
  };

  // Data polygon
  const dataPoints = categories.map((cat, i) => {
    const { x, y } = getCoordinates(i, cat.value, 10);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex flex-col items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
      <h3 className="text-sm font-bold text-slate-700 mb-2 tracking-wide">AI 역량 분석 (Visual Analytics)</h3>
      <div className="relative">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {/* Grid */}
          {renderGrid()}
          
          {/* Axis lines */}
          {categories.map((_, i) => {
            const { x, y } = getCoordinates(i, 10, 10);
            return <line key={i} x1={centerX} y1={centerY} x2={x} y2={y} stroke="#e2e8f0" />;
          })}

          {/* Data Polygon Area */}
          <polygon points={dataPoints} fill="rgba(99, 102, 241, 0.2)" stroke="#4f46e5" strokeWidth="2" />

          {/* Data Points */}
          {categories.map((cat, i) => {
            const { x, y } = getCoordinates(i, cat.value, 10);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="3"
                fill="#4f46e5"
                stroke="white"
                strokeWidth="1.5"
              />
            );
          })}

          {/* Labels */}
          {categories.map((cat, i) => {
            const { x, y } = getCoordinates(i, 12.5, 10); // Position slightly outside
            return (
              <text
                key={i}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                fontWeight="500"
                fill="#475569"
              >
                {cat.label}
              </text>
            );
          })}
          
          {/* Score Labels (inside) */}
          {categories.map((cat, i) => {
              const { x, y } = getCoordinates(i, cat.value + 1.2, 10);
              return (
                  <text key={`score-${i}`} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill="#4f46e5" fontWeight="bold">
                      {cat.value}
                  </text>
              )
          })}
        </svg>
      </div>
      <div className="mt-2 text-xs text-slate-500 text-center max-w-[280px]">
        {scores.summary}
      </div>
    </div>
  );
};
