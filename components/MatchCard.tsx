
import React from 'react';
import { Match, MatchStatus } from '../types';

interface MatchCardProps {
  match: Match;
  onSelect: (match: Match) => void;
  isSelected: boolean;
}

const MatchCard: React.FC<MatchCardProps> = ({ match, onSelect, isSelected }) => {
  return (
    <div 
      onClick={() => onSelect(match)}
      className={`p-4 rounded-xl cursor-pointer transition-all duration-300 border ${
        isSelected 
          ? 'bg-slate-700 border-emerald-500 shadow-lg shadow-emerald-500/20' 
          : 'bg-slate-800 border-slate-700 hover:border-slate-500'
      }`}
    >
      <div className="flex justify-between items-center mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{match.league}</span>
        <span className="text-xs px-2 py-1 rounded bg-slate-900 text-slate-300 font-mono">
          {match.date}
        </span>
      </div>
      
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col items-center flex-1">
          <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mb-2 border border-slate-700">
             <span className="text-xl font-bold">{match.homeTeam.name.charAt(0)}</span>
          </div>
          <p className="text-sm font-bold text-center truncate w-full">{match.homeTeam.name}</p>
        </div>
        
        <div className="text-slate-500 font-bold text-lg">VS</div>
        
        <div className="flex flex-col items-center flex-1">
          <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mb-2 border border-slate-700">
            <span className="text-xl font-bold">{match.awayTeam.name.charAt(0)}</span>
          </div>
          <p className="text-sm font-bold text-center truncate w-full">{match.awayTeam.name}</p>
        </div>
      </div>

      {match.prediction && (
        <div className="mt-4 pt-3 border-t border-slate-700">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-emerald-400">主胜 {match.prediction.homeWinProb}%</span>
            <span className="text-slate-400">平局 {match.prediction.drawProb}%</span>
            <span className="text-indigo-400">客胜 {match.prediction.awayWinProb}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden flex">
            <div style={{ width: `${match.prediction.homeWinProb}%` }} className="bg-emerald-500" />
            <div style={{ width: `${match.prediction.drawProb}%` }} className="bg-slate-600" />
            <div style={{ width: `${match.prediction.awayWinProb}%` }} className="bg-indigo-500" />
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchCard;
