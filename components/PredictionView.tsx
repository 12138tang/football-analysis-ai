
import React from 'react';
import { Match, Prediction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface PredictionViewProps {
  match: Match;
  prediction: Prediction;
}

const PredictionView: React.FC<PredictionViewProps> = ({ match, prediction }) => {
  const data = [
    { name: '主胜', value: prediction.homeWinProb, color: '#10b981' },
    { name: '平局', value: prediction.drawProb, color: '#4b5563' },
    { name: '客胜', value: prediction.awayWinProb, color: '#6366f1' },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
        <div className="bg-gradient-to-r from-emerald-600/20 to-indigo-600/20 p-6 border-b border-slate-700">
          <h2 className="text-2xl font-bold mb-1">AI 赛前深度分析</h2>
          <p className="text-slate-400 text-sm">实时数据源自 Gemini 3 Pro Search</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="h-64 bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
              <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">胜平负概率</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={60} stroke="#94a3b8" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                    itemStyle={{ color: '#f8fafc' }}
                    formatter={(value: number) => [`${value}%`, '概率']}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col justify-center items-center bg-emerald-500/5 rounded-xl p-6 border border-emerald-500/20">
              <span className="text-slate-400 text-sm uppercase font-bold mb-2">AI 预测比分</span>
              <div className="text-6xl font-black text-white flex items-center gap-4">
                <span className="text-emerald-500">{prediction.predictedScore.home}</span>
                <span className="text-slate-600 text-4xl">:</span>
                <span className="text-indigo-400">{prediction.predictedScore.away}</span>
              </div>
              <p className="mt-4 text-center text-slate-300 italic text-sm">
                "{prediction.reasoning.substring(0, 100)}..."
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                专家推理
              </h3>
              <p className="text-slate-300 leading-relaxed text-sm bg-slate-900/40 p-4 rounded-lg border border-slate-700 whitespace-pre-wrap">
                {prediction.reasoning}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
                  关键洞察
                </h3>
                <ul className="space-y-2">
                  {prediction.keyInsights.map((insight, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-400">
                      <span className="text-indigo-400 font-bold mt-0.5">•</span>
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
                  数据来源
                </h3>
                <div className="flex flex-wrap gap-2">
                  {prediction.sources.map((source, idx) => (
                    <a 
                      key={idx} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-full text-slate-400 hover:text-white hover:border-emerald-500 transition-colors"
                    >
                      {source.title.length > 25 ? source.title.substring(0, 25) + '...' : source.title}
                    </a>
                  ))}
                  {prediction.sources.length === 0 && <span className="text-slate-500 text-sm italic">模型内置知识库</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionView;
