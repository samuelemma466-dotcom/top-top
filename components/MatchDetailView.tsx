
import React, { useState } from 'react';
import { ChevronLeft, BarChart2, Users, Trophy, Timer, Info } from 'lucide-react';
import { Match } from '../types';
import { OddsButton } from './OddsButton';
import { useApp } from '../context';

interface Props {
  match: Match;
  onBack: () => void;
}

export const MatchDetailView: React.FC<Props> = ({ match, onBack }) => {
  const { addToSlip, betSlip } = useApp();
  const [activeTab, setActiveTab] = useState<'markets' | 'stats' | 'h2h'>('markets');

  const TeamLogo = ({ name, logoUrl }: { name: string, logoUrl?: string }) => {
    const fallbackSrc = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1e293b&color=60a5fa&size=128&font-size=0.35&bold=true&length=2`;
    
    return (
       <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-800 rounded-2xl flex items-center justify-center p-2 border border-slate-700 shadow-lg bg-gradient-to-br from-slate-800 to-slate-900 relative group overflow-hidden">
          <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <img 
            src={logoUrl || fallbackSrc} 
            alt={name} 
            className="w-full h-full object-contain drop-shadow-md transform group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
                e.currentTarget.src = fallbackSrc;
            }}
          />
       </div>
    );
  };

  const StatBar = ({ label, values }: { label: string, values: [number, number] }) => {
    const total = values[0] + values[1];
    const leftWidth = total === 0 ? 50 : (values[0] / total) * 100;
    
    return (
      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 tracking-wider">
          <span>{values[0]}</span>
          <span>{label}</span>
          <span>{values[1]}</span>
        </div>
        <div className="h-1.5 bg-slate-800 rounded-full flex overflow-hidden">
          <div className="bg-brand-500 h-full transition-all duration-500" style={{ width: `${leftWidth}%` }} />
          <div className="bg-slate-700 h-full flex-1" />
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in slide-in-from-right duration-300 min-h-screen bg-slate-950 pb-32">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 p-4 flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
          <ChevronLeft className="text-white" />
        </button>
        <div className="flex-1">
          <div className="text-[10px] font-black text-brand-400 uppercase tracking-widest">{match.league}</div>
          <div className="text-sm font-bold text-white truncate">{match.homeTeam} vs {match.awayTeam}</div>
        </div>
      </div>

      {/* Score Card */}
      <div className="p-4">
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl p-6 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12"><Trophy size={120} /></div>
          
          <div className="flex justify-between items-center relative z-10">
            <div className="flex flex-col items-center gap-3 flex-1">
               <TeamLogo name={match.homeTeam} logoUrl={match.homeTeamLogo} />
               <span className="text-xs font-bold text-white text-center leading-tight">{match.homeTeam}</span>
            </div>

            <div className="flex flex-col items-center gap-1 mx-2">
               <div className="text-4xl font-black text-white flex items-center gap-3">
                  <span>{match.score?.home ?? 0}</span>
                  <span className="text-slate-700 text-2xl">:</span>
                  <span>{match.score?.away ?? 0}</span>
               </div>
               <div className="flex items-center gap-1.5 px-3 py-1 bg-brand-500/10 rounded-full border border-brand-500/20">
                  <Timer size={12} className="text-brand-400 animate-pulse" />
                  <span className="text-[10px] font-mono font-bold text-brand-400">{match.time}</span>
               </div>
            </div>

            <div className="flex flex-col items-center gap-3 flex-1">
               <TeamLogo name={match.awayTeam} logoUrl={match.awayTeamLogo} />
               <span className="text-xs font-bold text-white text-center leading-tight">{match.awayTeam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 mb-6">
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 shadow-sm">
          {[
            { id: 'markets', label: 'Markets', icon: Info },
            { id: 'stats', label: 'Stats', icon: BarChart2 },
            { id: 'h2h', label: 'H2H', icon: Users }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all ${activeTab === tab.id ? 'bg-slate-800 text-brand-400 shadow-md ring-1 ring-white/5' : 'text-slate-500'}`}
            >
              <tab.icon size={14} /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 space-y-6">
        {activeTab === 'markets' && (
          <div className="space-y-6">
            {match.markets.map(market => (
              <div key={market.id} className="animate-fade-in">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 px-1">{market.name}</h3>
                <div className="grid grid-cols-2 gap-2">
                  {market.selections.map(sel => (
                    <OddsButton
                      key={sel.id}
                      odd={sel}
                      isSelected={betSlip.some(b => b.selectionId === sel.id)}
                      onClick={() => addToSlip({
                        matchId: match.id,
                        matchName: `${match.homeTeam} vs ${match.awayTeam}`,
                        selectionId: sel.id,
                        selectionName: sel.label === '1' ? match.homeTeam : sel.label === '2' ? match.awayTeam : sel.label,
                        marketName: market.name,
                        odd: sel.value
                      })}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-6 animate-fade-in">
            {match.stats ? (
              <>
                <StatBar label="Possession %" values={match.stats.possession} />
                <StatBar label="Shots on Target" values={match.stats.shotsOnTarget} />
                <StatBar label="Corners" values={match.stats.corners} />
                <StatBar label="Yellow Cards" values={match.stats.yellowCards} />
              </>
            ) : (
              <div className="text-center py-10 text-slate-600 italic">Live statistics not available for this event</div>
            )}
          </div>
        )}

        {activeTab === 'h2h' && (
          <div className="space-y-3 animate-fade-in">
            {match.h2h?.map((rec, i) => (
              <div key={i} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-500 uppercase">{rec.date}</span>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-white">{match.homeTeam}</span>
                  <div className="bg-slate-950 px-2 py-0.5 rounded text-xs font-black text-brand-400">{rec.score.home}-{rec.score.away}</div>
                  <span className="text-xs font-bold text-white">{match.awayTeam}</span>
                </div>
              </div>
            )) || <div className="text-center py-10 text-slate-600 italic">No head-to-head records found</div>}
          </div>
        )}
      </div>
    </div>
  );
};
