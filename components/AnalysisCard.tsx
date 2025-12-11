import React from 'react';
import { AnalysisHistoryItem } from '../types';
import EmotionRadarChart from './EmotionRadarChart';
import SentimentGauge from './SentimentGauge';
import { Share2, Trash2 } from 'lucide-react'; // Assuming Lucide or similar icons, or SVGs
// Using SVG icons inline to avoid dependency issues if lucide-react isn't available in env.

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
);

interface AnalysisCardProps {
  item: AnalysisHistoryItem;
  onDelete: (id: string) => void;
  isLatest?: boolean;
}

const AnalysisCard: React.FC<AnalysisCardProps> = ({ item, onDelete, isLatest = false }) => {
  const sentimentColor = 
    item.overallSentiment === 'Positive' ? 'text-green-600' :
    item.overallSentiment === 'Negative' ? 'text-red-600' :
    'text-yellow-600';

  const borderColor = isLatest ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-gray-100';

  return (
    <div className={`bg-white rounded-xl shadow-sm border ${borderColor} p-6 mb-6 transition-all duration-300 hover:shadow-md`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold bg-gray-100 ${sentimentColor}`}>
              {item.overallSentiment}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(item.timestamp).toLocaleString()}
            </span>
          </div>
          <p className="text-gray-500 text-sm mt-2 line-clamp-2 italic">"{item.originalText}"</p>
        </div>
        <button 
          onClick={() => onDelete(item.id)}
          className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition-colors"
          title="Delete analysis"
        >
          <TrashIcon />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1: Core Metrics */}
        <div className="col-span-1 flex flex-col justify-center space-y-4">
           <SentimentGauge score={item.sentimentScore} />
           <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
             <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Detected Language</h4>
             <p className="text-slate-800 font-medium">{item.detectedLanguage || 'Unknown'}</p>
           </div>
        </div>

        {/* Column 2: Emotional Breakdown */}
        <div className="col-span-1">
          <h4 className="text-sm font-semibold text-gray-700 mb-2 text-center">Emotional Profile</h4>
          <EmotionRadarChart emotions={item.emotions} />
        </div>

        {/* Column 3: Insights & Topics */}
        <div className="col-span-1 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Key Topics</h4>
            <div className="flex flex-wrap gap-2">
              {item.keyTopics.map((topic, idx) => (
                <span key={idx} className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-md border border-indigo-100">
                  {topic}
                </span>
              ))}
            </div>
          </div>
          
          <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
             <h4 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1 flex items-center gap-1">
               Insight
             </h4>
             <p className="text-sm text-gray-800">{item.actionableInsight}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
         <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Summary</h4>
         <p className="text-gray-700 text-sm leading-relaxed">{item.summary}</p>
      </div>
    </div>
  );
};

export default AnalysisCard;
