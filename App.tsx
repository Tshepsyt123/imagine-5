import React, { useState, useEffect, useCallback } from 'react';
import { analyzeSentiment } from './services/geminiService';
import { AnalysisHistoryItem, AnalysisStatus } from './types';
import AnalysisCard from './components/AnalysisCard';
import { v4 as uuidv4 } from 'uuid'; // We'll implement a simple uuid fallback if not using a library, but actually a simple random string is fine for this demo.

// Simple unique ID generator to avoid external heavy deps for just this
const generateId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36);

// Icons
const RobotIcon = () => (
  <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const LoadingSpinner = () => (
  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('sentiment_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('sentiment_history', JSON.stringify(history));
  }, [history]);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;

    setStatus('loading');
    setError(null);

    try {
      const result = await analyzeSentiment(inputText);
      
      const newItem: AnalysisHistoryItem = {
        ...result,
        id: generateId(),
        timestamp: Date.now(),
        originalText: inputText
      };

      setHistory(prev => [newItem, ...prev]);
      setInputText(''); // Clear input on success
      setStatus('success');
    } catch (err: any) {
      setStatus('error');
      setError(err.message || "An unexpected error occurred.");
    }
  };

  const handleDelete = useCallback((id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        setInputText(text);
      }
    };
    reader.readAsText(file);
    // Reset the input value so the same file can be selected again if needed
    event.target.value = '';
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear all history?")) {
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RobotIcon />
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Imagine 5</h1>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Input Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="mb-4 flex justify-between items-end">
             <div>
                <h2 className="text-lg font-semibold text-slate-800">New Analysis</h2>
                <p className="text-sm text-slate-500">Enter text or upload a document to analyze sentiment.</p>
             </div>
             <label className="cursor-pointer text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center gap-1">
                <span>Upload .txt/.json</span>
                <input type="file" accept=".txt,.json,.csv" onChange={handleFileUpload} className="hidden" />
             </label>
          </div>

          <div className="relative">
            <textarea
              className="w-full h-40 p-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-none transition-all text-slate-700 placeholder-slate-400"
              placeholder="Paste your text here (e.g., customer reviews, emails, articles)..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={status === 'loading'}
            />
            <div className="absolute bottom-4 right-4 text-xs text-slate-400 pointer-events-none">
              {inputText.length} characters
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={!inputText.trim() || status === 'loading'}
              className={`
                flex items-center px-6 py-2.5 rounded-lg text-white font-medium transition-all shadow-lg shadow-indigo-200
                ${!inputText.trim() || status === 'loading' 
                  ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                  : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-300 active:transform active:scale-95'}
              `}
            >
              {status === 'loading' && <LoadingSpinner />}
              {status === 'loading' ? 'Analyzing...' : 'Analyze Sentiment'}
            </button>
          </div>
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 text-sm">
              <strong>Error:</strong> {error}
            </div>
          )}
        </section>

        {/* Results Stream */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-800">
               Analysis History <span className="text-slate-400 font-normal text-sm ml-2">({history.length})</span>
            </h2>
            {history.length > 0 && (
              <button onClick={handleClearHistory} className="text-xs text-red-500 hover:text-red-700 underline">
                Clear All
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
              <div className="inline-block p-4 rounded-full bg-slate-100 mb-4">
                <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-slate-500 font-medium">No analyses yet</p>
              <p className="text-slate-400 text-sm mt-1">Start by entering some text above.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {history.map((item, index) => (
                <AnalysisCard 
                  key={item.id} 
                  item={item} 
                  onDelete={handleDelete} 
                  isLatest={index === 0}
                />
              ))}
            </div>
          )}
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-5xl mx-auto px-6 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} Imagine 5. Built with React & Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;