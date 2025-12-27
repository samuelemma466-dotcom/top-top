
import React, { useState, useEffect, useRef } from 'react';
import { Timer, PlayCircle, Trophy, CalendarClock, TrendingUp, List, Tv } from 'lucide-react';
import { useApp } from '../context';
import { OddsButton } from './OddsButton';
import { Match, TeamStanding } from '../types';

export const VirtualSports = () => {
  const { addToSlip, betSlip } = useApp();
  
  // Game State
  const [timeLeft, setTimeLeft] = useState(20); 
  const [status, setStatus] = useState<'betting' | 'playing' | 'result'>('betting');
  const [activeTab, setActiveTab] = useState<'match' | 'table'>('match');
  const [commentary, setCommentary] = useState("Match about to start...");
  
  // Schedule State (Index 0 is current/live, others are upcoming)
  const [schedule, setSchedule] = useState<Match[]>([]);
  const matchIdCounter = useRef(2000);

  // Teams pool
  const teams = ['Cyber Madrid', 'Robo United', 'Digital City', 'Pixel Germain', 'Meta Milan', 'Bit Juventus', 'Nano Napoli', 'Droid Dortmund'];

  // Standings State
  const [standings, setStandings] = useState<TeamStanding[]>([]);

  // Init Standings
  useEffect(() => {
      const initialStandings = teams.map(t => ({
          team: t,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          gd: 0,
          points: 0,
          form: []
      }));
      setStandings(initialStandings);
  }, []);

  // Helper to generate a random match
  const generateMatch = (offsetIndex: number) => {
    const home = teams[Math.floor(Math.random() * teams.length)];
    let away = teams[Math.floor(Math.random() * teams.length)];
    while (home === away) away = teams[Math.floor(Math.random() * teams.length)];

    matchIdCounter.current += 1;
    
    const now = new Date();
    now.setMinutes(now.getMinutes() + (offsetIndex * 3)); 
    const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    return {
      id: `v${matchIdCounter.current}`,
      sport: 'virtual' as const,
      league: 'V-League',
      homeTeam: home,
      awayTeam: away,
      score: { home: 0, away: 0 },
      time: timeString,
      isLive: false,
      markets: [{
        id: `vmk${matchIdCounter.current}`,
        name: 'Match Winner',
        selections: [
          { id: '1', label: '1', value: parseFloat((Math.random() * 2 + 1.5).toFixed(2)) },
          { id: 'x', label: 'X', value: parseFloat((Math.random() * 3 + 2.5).toFixed(2)) },
          { id: '2', label: '2', value: parseFloat((Math.random() * 2 + 1.5).toFixed(2)) },
        ]
      }]
    };
  };

  // Initial Schedule Load
  useEffect(() => {
    if (schedule.length === 0) {
      const initialSchedule = Array.from({ length: 4 }).map((_, i) => generateMatch(i));
      setSchedule(initialSchedule);
    }
  }, []);

  // Update Standings Logic
  const updateStandings = (match: Match) => {
      if (!match.score) return;
      const { home, away } = match.score;
      
      setStandings(prev => {
          const newStandings = [...prev];
          
          const updateTeam = (name: string, gf: number, ga: number) => {
              const idx = newStandings.findIndex(t => t.team === name);
              if (idx === -1) return;
              
              const team = newStandings[idx];
              team.played += 1;
              team.gd += (gf - ga);
              
              if (gf > ga) {
                  team.won += 1;
                  team.points += 3;
                  team.form = ['W', ...team.form].slice(0,5);
              } else if (gf < ga) {
                  team.lost += 1;
                  team.form = ['L', ...team.form].slice(0,5);
              } else {
                  team.drawn += 1;
                  team.points += 1;
                  team.form = ['D', ...team.form].slice(0,5);
              }
          };

          updateTeam(match.homeTeam, home, away);
          updateTeam(match.awayTeam, away, home);
          
          return newStandings.sort((a, b) => b.points - a.points || b.gd - a.gd);
      });
  };

  // Simulation Commentary Loop
  useEffect(() => {
      if (status !== 'playing') return;
      
      const comments = [
          "Kick off! The game is underway.",
          "Great pass through the midfield...",
          "Dangerous attack from the wing!",
          "Solid defending to clear the ball.",
          "Corner kick opportunity...",
          "SHOT ON GOAL!",
          "The crowd is going wild!",
          "Final whistle approaching..."
      ];
      
      let i = 0;
      const interval = setInterval(() => {
          setCommentary(comments[i % comments.length]);
          i++;
      }, 1500);
      
      return () => clearInterval(interval);
  }, [status]);

  // Game Loop
  useEffect(() => {
    if (schedule.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          if (status === 'betting') {
            setStatus('playing');
            setActiveTab('match'); // Force switch to match view
            return 8; // 8 seconds simulation time
          } else if (status === 'playing') {
            setStatus('result');
            
            // Determine Result for the CURRENT match
            setSchedule(prevSchedule => {
                const active = prevSchedule[0];
                const homeScore = Math.floor(Math.random() * 5);
                const awayScore = Math.floor(Math.random() * 5);
                
                const updatedActive = { ...active, score: { home: homeScore, away: awayScore } };
                
                // Trigger Standings Update
                updateStandings(updatedActive);
                
                return [updatedActive, ...prevSchedule.slice(1)];
            });
            
            setCommentary("Full Time");
            return 5; // 5 seconds result display
          } else {
            // Reset Phase: Shift Schedule
            setStatus('betting');
            setCommentary("Place your bets for the next round");
            
            setSchedule(prevSchedule => {
                const nextSchedule = prevSchedule.slice(1);
                nextSchedule.push(generateMatch(nextSchedule.length));
                return nextSchedule;
            });
            
            return 20; // Reset betting timer
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, schedule]);

  if (schedule.length === 0) return null;

  const currentMatch = schedule[0];
  const upcomingMatches = schedule.slice(1);

  return (
    <div className="space-y-6">
        
      {/* --- NAV TABS --- */}
      <div className="flex gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800">
          <button 
            onClick={() => setActiveTab('match')}
            className={`flex-1 py-2 rounded-md text-xs font-bold uppercase flex items-center justify-center gap-2 transition-all ${activeTab === 'match' ? 'bg-slate-800 text-brand-400 shadow-sm' : 'text-slate-500 hover:text-white'}`}
          >
              <Tv size={14} /> Match
          </button>
          <button 
            onClick={() => setActiveTab('table')}
            className={`flex-1 py-2 rounded-md text-xs font-bold uppercase flex items-center justify-center gap-2 transition-all ${activeTab === 'table' ? 'bg-slate-800 text-brand-400 shadow-sm' : 'text-slate-500 hover:text-white'}`}
          >
              <List size={14} /> Standings
          </button>
      </div>
        
      {/* --- ACTIVE MATCH SECTION --- */}
      {activeTab === 'match' && (
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-brand-400">
            <Trophy size={20} className="animate-pulse" />
            <span className="font-bold uppercase tracking-wider">Live Arena</span>
            </div>
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full font-mono font-bold text-sm ${status === 'betting' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
            <Timer size={14} />
            00:{timeLeft.toString().padStart(2, '0')}
            </div>
        </div>

        {/* Video / Screen Area */}
        <div className="relative h-56 bg-black rounded-lg overflow-hidden mb-4 border border-slate-700 flex items-center justify-center shadow-inner">
            {status === 'playing' ? (
            <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center w-full">
                <div className="absolute top-4 bg-black/50 px-3 py-1 rounded-full border border-slate-700 backdrop-blur-sm">
                    <span className="text-brand-400 font-mono text-xs animate-pulse">{commentary}</span>
                </div>
                
                <div className="flex items-center gap-8 mb-8 mt-4">
                    <div className="text-center">
                        <div className="text-3xl font-black text-white mb-2">{currentMatch.homeTeam}</div>
                        <div className="text-slate-500 text-xs uppercase tracking-widest">Home</div>
                    </div>
                    <div className="text-xl font-bold text-slate-600">VS</div>
                    <div className="text-center">
                        <div className="text-3xl font-black text-white mb-2">{currentMatch.awayTeam}</div>
                        <div className="text-slate-500 text-xs uppercase tracking-widest">Away</div>
                    </div>
                </div>
                
                {/* Pitch Visualization (Abstract) */}
                <div className="w-3/4 h-24 bg-slate-800/50 rounded-lg border border-slate-700 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_49%,rgba(255,255,255,0.1)_50%,transparent_51%)]"></div>
                    <div className="absolute w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_10px_#34d399] animate-[bounce_2s_infinite]" style={{ left: '50%', top: '50%' }}></div>
                </div>
            </div>
            ) : status === 'result' ? (
            <div className="text-center animate-pop-in w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950">
                <div className="text-brand-400 text-xs font-bold uppercase tracking-widest mb-4">Full Time</div>
                <div className="flex items-center justify-center gap-6 w-full">
                    <div className="text-right flex-1">
                        <div className="text-2xl font-black text-white leading-none">{currentMatch.homeTeam}</div>
                    </div>
                    <div className="bg-slate-800 px-6 py-3 rounded-lg border border-slate-700 flex gap-4 text-4xl font-black text-white shadow-lg">
                        <span className="text-emerald-400">{currentMatch.score?.home}</span>
                        <span className="text-slate-600">:</span>
                        <span className="text-emerald-400">{currentMatch.score?.away}</span>
                    </div>
                    <div className="text-left flex-1">
                        <div className="text-2xl font-black text-white leading-none">{currentMatch.awayTeam}</div>
                    </div>
                </div>
            </div>
            ) : (
            <div className="flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 w-full h-full relative overflow-hidden">
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand-500 via-transparent to-transparent"></div>
                
                <div className="flex items-center justify-between w-3/4 mb-6 z-10">
                    <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-700 rounded-full mb-2 flex items-center justify-center border-2 border-slate-600">
                            <span className="font-bold text-xl text-white">{currentMatch.homeTeam[0]}</span>
                        </div>
                        <div className="text-lg font-bold text-white text-center leading-tight">{currentMatch.homeTeam}</div>
                    </div>
                    <div className="text-4xl font-black text-slate-600 italic mx-4">VS</div>
                    <div className="flex flex-col items-center">
                         <div className="w-16 h-16 bg-slate-700 rounded-full mb-2 flex items-center justify-center border-2 border-slate-600">
                            <span className="font-bold text-xl text-white">{currentMatch.awayTeam[0]}</span>
                        </div>
                        <div className="text-lg font-bold text-white text-center leading-tight">{currentMatch.awayTeam}</div>
                    </div>
                </div>
                <div className="bg-brand-500/10 text-brand-400 px-4 py-1 rounded-full text-xs font-bold animate-pulse border border-brand-500/20">
                    BETS CLOSING SOON
                </div>
            </div>
            )}
        </div>

        {/* Active Match Markets */}
        <div className={`transition-all duration-300 ${status !== 'betting' ? 'opacity-50 grayscale pointer-events-none' : 'opacity-100'}`}>
            <div className="flex items-center justify-between mb-2">
                <div className="text-xs text-slate-400 font-bold uppercase">Main Market</div>
                {status !== 'betting' && <span className="text-[10px] text-rose-500 font-bold uppercase">Suspended</span>}
            </div>
            <div className="grid grid-cols-3 gap-2">
            {currentMatch.markets[0].selections.map(sel => {
                const isSelected = betSlip.some(s => s.selectionId === sel.id && s.matchId === currentMatch.id);
                return (
                <OddsButton 
                    key={sel.id}
                    odd={sel}
                    isSelected={isSelected}
                    onClick={() => addToSlip({
                        matchId: currentMatch.id,
                        matchName: `${currentMatch.homeTeam} vs ${currentMatch.awayTeam}`,
                        selectionId: sel.id,
                        selectionName: sel.label === '1' ? currentMatch.homeTeam : sel.label === '2' ? currentMatch.awayTeam : 'Draw',
                        marketName: 'Match Winner',
                        odd: sel.value
                    })}
                />
                );
            })}
            </div>
        </div>
      </div>
      )}

      {/* --- STANDINGS TABLE SECTION --- */}
      {activeTab === 'table' && (
          <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden animate-fade-in">
              <table className="w-full text-sm text-left text-slate-400">
                  <thead className="text-xs text-slate-300 uppercase bg-slate-800">
                      <tr>
                          <th className="px-4 py-3">Team</th>
                          <th className="px-2 py-3 text-center">P</th>
                          <th className="px-2 py-3 text-center">GD</th>
                          <th className="px-4 py-3 text-right">Pts</th>
                      </tr>
                  </thead>
                  <tbody>
                      {standings.map((team, index) => (
                          <tr key={team.team} className="border-b border-slate-800 hover:bg-slate-800/50">
                              <td className="px-4 py-3 font-medium text-white flex items-center gap-2">
                                  <span className={`text-[10px] w-4 h-4 flex items-center justify-center rounded ${index < 3 ? 'bg-brand-500 text-white' : 'bg-slate-700 text-slate-400'}`}>{index + 1}</span>
                                  {team.team}
                              </td>
                              <td className="px-2 py-3 text-center">{team.played}</td>
                              <td className="px-2 py-3 text-center font-mono">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
                              <td className="px-4 py-3 text-right font-bold text-white">{team.points}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      )}

      {/* --- UPCOMING MATCHES --- */}
      <div>
          <div className="flex items-center gap-2 mb-3 px-1">
              <CalendarClock size={16} className="text-slate-400" />
              <h3 className="text-white font-bold text-sm uppercase tracking-wide">Coming Up Next</h3>
              <span className="ml-auto text-[10px] text-slate-500 bg-slate-800 px-2 py-1 rounded">Multi-Bet Available</span>
          </div>

          <div className="space-y-3">
              {upcomingMatches.map((match, index) => (
                  <div key={match.id} className="bg-slate-800 rounded-lg p-3 border border-slate-700/50 hover:border-brand-500/30 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                                  {index === 0 ? 'Next' : match.time}
                              </span>
                              <span className="text-xs font-bold text-white">{match.homeTeam}</span>
                              <span className="text-xs text-slate-500">vs</span>
                              <span className="text-xs font-bold text-white">{match.awayTeam}</span>
                          </div>
                          <TrendingUp size={12} className="text-slate-600" />
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2">
                        {match.markets[0].selections.map(sel => {
                            const isSelected = betSlip.some(s => s.selectionId === sel.id && s.matchId === match.id);
                            return (
                                <button
                                    key={sel.id}
                                    onClick={() => addToSlip({
                                        matchId: match.id,
                                        matchName: `${match.homeTeam} vs ${match.awayTeam}`,
                                        selectionId: sel.id,
                                        selectionName: sel.label === '1' ? match.homeTeam : sel.label === '2' ? match.awayTeam : 'Draw',
                                        marketName: 'Match Winner',
                                        odd: sel.value
                                    })}
                                    className={`py-1.5 rounded flex items-center justify-between px-2 border transition-all ${isSelected ? 'bg-brand-500 border-brand-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                                >
                                    <span className="text-[10px] font-bold opacity-70">{sel.label === '1' ? '1' : sel.label === '2' ? '2' : 'X'}</span>
                                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-brand-400'}`}>{sel.value.toFixed(2)}</span>
                                </button>
                            );
                        })}
                      </div>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};
