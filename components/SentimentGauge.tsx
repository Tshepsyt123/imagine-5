import React from 'react';

interface SentimentGaugeProps {
  score: number; // -1 to 1
}

const SentimentGauge: React.FC<SentimentGaugeProps> = ({ score }) => {
  // Normalize score from [-1, 1] to [0, 100] for percentage
  const percentage = ((score + 1) / 2) * 100;

  // Determine color based on score
  let colorClass = "bg-gray-400";
  if (score > 0.3) colorClass = "bg-green-500";
  else if (score < -0.3) colorClass = "bg-red-500";
  else colorClass = "bg-yellow-500";

  return (
    <div className="w-full flex flex-col items-center">
      <div className="relative w-full h-4 bg-gray-200 rounded-full overflow-hidden">
        {/* Gradient Background for visual reference */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-400 via-yellow-300 to-green-400 opacity-30"></div>
        
        {/* Indicator Line */}
        <div 
            className={`absolute top-0 bottom-0 w-1 bg-slate-800 shadow-lg transition-all duration-1000 ease-out`}
            style={{ left: `${percentage}%` }}
        />
      </div>
      <div className="flex justify-between w-full text-xs text-gray-500 mt-1">
        <span>Negative (-1.0)</span>
        <span>Neutral (0.0)</span>
        <span>Positive (+1.0)</span>
      </div>
      <div className="mt-2 text-2xl font-bold text-slate-700">
        {score.toFixed(2)}
      </div>
      <p className="text-sm text-gray-500">Sentiment Score</p>
    </div>
  );
};

export default SentimentGauge;
