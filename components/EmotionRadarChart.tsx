import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { EmotionScores } from '../types';

interface EmotionRadarChartProps {
  emotions: EmotionScores;
}

const EmotionRadarChart: React.FC<EmotionRadarChartProps> = ({ emotions }) => {
  const data = [
    { subject: 'Joy', A: emotions.joy, fullMark: 1 },
    { subject: 'Surprise', A: emotions.surprise, fullMark: 1 },
    { subject: 'Fear', A: emotions.fear, fullMark: 1 },
    { subject: 'Sadness', A: emotions.sadness, fullMark: 1 },
    { subject: 'Anger', A: emotions.anger, fullMark: 1 },
    { subject: 'Neutral', A: emotions.neutral, fullMark: 1 },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} axisLine={false} />
          <Radar
            name="Emotion Score"
            dataKey="A"
            stroke="#6366f1"
            strokeWidth={2}
            fill="#818cf8"
            fillOpacity={0.4}
          />
          <Tooltip 
            formatter={(value: number) => [value.toFixed(2), 'Score']}
            contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EmotionRadarChart;
