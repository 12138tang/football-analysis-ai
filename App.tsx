
import React, { useState, useEffect, useCallback } from 'react';
import { Match, League, MatchStatus, Prediction } from './types';
import { MAJOR_LEAGUES } from './constants';
import { analyzeMatch, fetchUpcomingMatches } from './services/geminiService';
import MatchCard from './components/MatchCard';
import PredictionView from './components/PredictionView';

const App: React.FC = () => {
  const [selectedLeague, setSelectedLeague] = useState<League>(MAJOR_LEAGUES[0]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUpcomingMatches(selectedLeague.name);
      const formattedMatches: Match[] = data.map(m => ({
        ...m,
        status: MatchStatus.UPCOMING,
        homeTeam: { name: m.homeTeam, form: ['W', 'D', 'W'] },
        awayTeam: { name: m.awayTeam, form: ['L', 'W', 'D'] }
      }));
      setMatches(formattedMatches);
      if (formattedMatches.length > 0) {
        setSelectedMatch(formattedMatches[0]);
      }
    } catch (err) {
      setError("加载比赛数据失败。请检查您的 API 密钥或网络连接。");
    } finally {
      setLoading(false);
    }
  }, [selectedLeague]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const handleAnalyze = async () => {
    if (!selectedMatch) return;
    
    setAnalyzing(true);
    try {
      const result = await analyzeMatch(
        selectedMatch.homeTeam.name, 
        selectedMatch.awayTeam.name, 
        selectedMatch.league
      );
      
      const updatedMatch = { ...selectedMatch, prediction: result };
      setSelectedMatch(updatedMatch);
      setMatches(prev => prev.map(m => m.id === selectedMatch.id ? updatedMatch : m));
    } catch (err) {
      setError("AI 分析失败。请稍后重试。");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-xl font-black tracking-tight text-white uppercase italic">进球天才<span className="text-emerald-500">AI</span></h1>
        </div>

        <nav className="hidden md:flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
          {MAJOR_LEAGUES.map(league => (
            <button
              key={league.id}
              onClick={() => setSelectedLeague(league)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                selectedLeague.id === league.id 
                  ? 'bg-slate-700 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              {league.name}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden lg:block text-right">
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">模型引擎</p>
            <p className="text-xs text-slate-300 font-mono">Gemini 3 Pro + 实时搜索</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar: Match List */}
        <section className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              近期赛程
              <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400">{matches.length}</span>
            </h2>
            <button onClick={loadMatches} className="text-slate-400 hover:text-emerald-400 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-250px)] pr-2">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse bg-slate-800 h-32 rounded-xl w-full" />
              ))
            ) : error ? (
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-center">
                <p className="text-sm">{error}</p>
                <button 
                  onClick={loadMatches}
                  className="mt-4 px-4 py-2 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition-colors"
                >
                  重试加载
                </button>
              </div>
            ) : (
              matches.map(match => (
                <MatchCard 
                  key={match.id} 
                  match={match} 
                  isSelected={selectedMatch?.id === match.id}
                  onSelect={setSelectedMatch}
                />
              ))
            )}
          </div>
        </section>

        {/* Content Area: Prediction */}
        <section className="lg:col-span-8 space-y-8">
          {!selectedMatch ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-slate-800/30 rounded-3xl border border-dashed border-slate-700">
              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-300">请选择一场比赛进行分析</h3>
              <p className="text-slate-500 max-w-sm mt-2">从左侧列表中选择任何即将到来的比赛，生成 AI 驱动的预测和技术分析。</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-slate-800 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-black">{selectedMatch.homeTeam.name}</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">主场</span>
                  </div>
                  <div className="px-4 py-1 bg-slate-900 rounded-full text-sm font-mono text-emerald-400 border border-emerald-500/20">VS</div>
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-black">{selectedMatch.awayTeam.name}</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">客场</span>
                  </div>
                </div>

                <button 
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className={`relative group overflow-hidden px-8 py-3 rounded-xl font-bold text-white transition-all transform active:scale-95 ${
                    analyzing 
                    ? 'bg-slate-700 cursor-not-allowed opacity-70' 
                    : 'bg-gradient-to-r from-emerald-600 to-indigo-600 hover:shadow-xl hover:shadow-emerald-500/20'
                  }`}
                >
                  <span className="flex items-center gap-2 relative z-10">
                    {analyzing ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        分析中...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 group-hover:rotate-12 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        获取 AI 洞察
                      </>
                    )}
                  </span>
                </button>
              </div>

              {selectedMatch.prediction ? (
                <PredictionView 
                  match={selectedMatch} 
                  prediction={selectedMatch.prediction} 
                />
              ) : (
                <div className="h-96 bg-slate-800/20 rounded-2xl border border-slate-800 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-bold text-slate-300">准备分析</h4>
                  <p className="text-slate-500 max-w-xs mt-2">模型已准备好扫描新闻、球队近况和球员数据。点击“获取 AI 洞察”开始。</p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 opacity-50">
            <div className="w-8 h-8 bg-slate-700 rounded flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-bold tracking-tight text-white uppercase italic text-sm">进球天才 (GoalGenius) AI</span>
          </div>
          
          <div className="text-xs text-slate-500 text-center">
            <p>© 2024 进球天才 AI 分析引擎。预测结果仅供参考。</p>
            <p className="mt-1">基于 Gemini 3 Pro Preview 构建 • 实时数据联动</p>
          </div>

          <div className="flex gap-4">
            <a href="#" className="text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">文档</a>
            <a href="#" className="text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">隐私</a>
            <a href="#" className="text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">API</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
