export interface EmotionScores {
  joy: number;
  anger: number;
  sadness: number;
  fear: number;
  surprise: number;
  neutral: number;
}

export interface SentimentResult {
  overallSentiment: 'Positive' | 'Negative' | 'Neutral' | 'Mixed';
  sentimentScore: number; // -1 to 1
  emotions: EmotionScores;
  keyTopics: string[];
  actionableInsight: string;
  summary: string;
  detectedLanguage?: string;
}

export interface AnalysisHistoryItem extends SentimentResult {
  id: string;
  timestamp: number;
  originalText: string;
}

export type AnalysisStatus = 'idle' | 'loading' | 'success' | 'error';
