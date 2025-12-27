
import React, { useState } from 'react';
import { X, ChevronDown, Ticket, CheckCircle, ArrowLeftRight, AlertTriangle } from 'lucide-react';
import { useApp } from '../context';
import { BetSelection } from '../types';

export const BetSlipDrawer = () => {
  const { betSlip, removeFromSlip, addToSlip, placeBet, clearSlip, isSlipOpen, setSlipOpen, matches } = useApp();
  const [stake, setStake] = useState(10);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [swappingId, setSwappingId] = useState<string | null>(null);

  const totalOdds = betSlip.reduce((acc, curr) => acc * curr.odd, 1);
  const returns = stake * totalOdds;

  const handlePlaceBet = async () => {
    setPlacing(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    const res = await placeBet(stake);
    setPlacing(false);
    
    if(res) {
        setSuccess(true);
        setTimeout(() => {
            setSlipOpen(false);
            setTimeout(() => {
                setSuccess(false);
                clearSlip();
            }, 300);
        }, 2000);
    }
  };

  // Helper to find the opposite bet (e.g. Home -> Away)
  const getOppositeCandidate = (sel: BetSelection) => {
     const match = matches.find(m => m.id === sel.matchId);
     if (!match) return null;
     const market = match.markets.find(m => m.name === sel.marketName);
     if (!market) return null;
     
     const currentOdd = market.selections.find(s => s.id === sel.selectionId);
     if (!currentOdd) return null;

     let targetLabel = '';
     if (currentOdd.label === '1') targetLabel = '2';
     else if (currentOdd.label === '2') targetLabel = '1';
     else if (currentOdd.label === 'LAL') targetLabel = 'GSW'; // Handle mock labels
     else if (currentOdd.label === 'GSW') targetLabel = 'LAL';
     else if (currentOdd.label === 'BOS') targetLabel = 'MIA';
     else if (currentOdd.label === 'MIA') targetLabel = 'BOS';
     else return null; 

     const targetOdd = market.selections.find(s => s.label === targetLabel);
     if (!targetOdd) return null;

     const targetName = targetLabel === '1' ? match.homeTeam : match.awayTeam;

     return { odd: targetOdd, name: targetName };
  };

  const handleConfirmSwap = (sel: BetSelection) => {
      const candidate = getOppositeCandidate(sel);
      if (!candidate) return;

      // Remove old, add new
      removeFromSlip(sel.selectionId);
      addToSlip({
          matchId: sel.matchId,
          matchName: sel.matchName,
          selectionId: candidate.odd.id,
          selectionName: candidate.name,
          marketName: sel.marketName,
          odd: candidate.odd.value
      });
      setSwappingId(null);
  };

  // Mini View (Floating Button)
  if (!isSlipOpen && betSlip.length > 0) {
    return (
      <div className="fixed bottom-24 right-4 z-40 animate-bounce">
        <button 
          onClick={() => setSlipOpen(true)}
          className="bg-brand-500 text-white w-16 h-16 rounded-full shadow-2xl shadow-brand-500/50 flex flex-col items-center justify-center border-4 border-slate-900"
        >
          <span className="font-bold text-lg">{betSlip.length}</span>
          <span className="text-[10px] uppercase font-bold">Slip</span>
        </button>
      </div>
    );
  }

  if (betSlip.length === 0 && !isSlipOpen) return null;

  return (
    <>
      {isSlipOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" 
          onClick={() => !success && setSlipOpen(false)}
        />
      )}

      <div className={`fixed bottom-0 left-0 w-full bg-slate-900 rounded-t-3xl z-50 transition-transform duration-300 ease-out border-t border-slate-800 max-h-[85vh] flex flex-col ${isSlipOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        
        {success && (
          <div className="absolute inset-0 z-50 bg-slate-900/95 rounded-t-3xl flex flex-col items-center justify-center animate-fade-in">
             <div className="bg-emerald-500 rounded-full p-4 mb-4 shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-pop-in">
                  <CheckCircle size={48} className="text-white" strokeWidth={3} />
             </div>
             <h3 className="text-2xl font-black text-white italic mb-1 animate-slide-up" style={{ animationDelay: '100ms' }}>BET PLACED!</h3>
             <p className="text-slate-400 text-sm animate-slide-up" style={{ animationDelay: '200ms' }}>Good luck!</p>
          </div>
        )}

        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-800/20 rounded-t-3xl" onClick={() => !success && setSlipOpen(false)}>
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-500/30">
                    {betSlip.length}
                </div>
                <span className="font-bold text-xl text-white tracking-tight">Your Bet Slip</span>
            </div>
            <button onClick={() => setSlipOpen(false)} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors">
                <ChevronDown className="w-6 h-6 text-slate-400" />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
          {betSlip.length === 0 ? (
             <div className="text-center py-16 text-slate-500">
                 <Ticket className="w-16 h-16 mx-auto mb-4 opacity-10" />
                 <p className="font-medium">Selection is empty</p>
                 <p className="text-xs mt-1">Add odds from sports to start betting</p>
             </div>
          ) : (
             betSlip.map((sel) => {
                const opposite = getOppositeCandidate(sel);
                const isSwapping = swappingId === sel.selectionId;

                if (isSwapping && opposite) {
                    return (
                        <div key={sel.selectionId} className="bg-amber-500/10 border border-amber-500/40 p-4 rounded-2xl animate-pop-in relative overflow-hidden">
                             <div className="flex items-center gap-2 mb-3 text-amber-500 font-bold text-xs uppercase tracking-widest">
                                 <AlertTriangle size={14} /> Swapping Prediction
                             </div>
                             <div className="flex justify-between items-center mb-4 bg-slate-950/50 p-3 rounded-xl">
                                 <div className="opacity-40 line-through text-xs text-slate-400">{sel.selectionName}</div>
                                 <ArrowLeftRight size={16} className="text-amber-500 animate-pulse" />
                                 <div className="text-white font-black text-sm">{opposite.name}</div>
                             </div>
                             <div className="flex gap-3">
                                 <button 
                                    onClick={() => setSwappingId(null)}
                                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold hover:bg-slate-700 transition-colors"
                                 >
                                     Cancel
                                 </button>
                                 <button 
                                    onClick={() => handleConfirmSwap(sel)}
                                    className="flex-1 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-all active:scale-95"
                                 >
                                     Switch @ {opposite.odd.value.toFixed(2)}
                                 </button>
                             </div>
                        </div>
                    );
                }

                return (
                    <div key={sel.selectionId} className="bg-slate-800 p-4 rounded-2xl flex justify-between items-start border border-slate-700/50 hover:border-slate-600 transition-all shadow-lg group">
                        <div className="flex-1">
                            <div className="text-brand-400 font-black text-lg group-hover:text-brand-300 transition-colors">{sel.selectionName} @ {sel.odd.toFixed(2)}</div>
                            <div className="text-xs text-slate-400 mt-1.5 font-medium flex items-center gap-1">
                                <span className="text-slate-500">{sel.marketName}</span>
                                <span>•</span>
                                <span className="text-slate-300">{sel.matchName}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                            {opposite && !placing && (
                                <button 
                                    onClick={() => setSwappingId(sel.selectionId)}
                                    className="bg-slate-900/50 text-slate-500 hover:text-amber-500 p-2 rounded-xl transition-all border border-transparent hover:border-amber-500/30"
                                    title={`Bet Against (Switch to ${opposite.name})`}
                                >
                                    <ArrowLeftRight size={18} />
                                </button>
                            )}
                            <button 
                                onClick={() => removeFromSlip(sel.selectionId)}
                                className="bg-slate-900/50 text-slate-500 hover:text-rose-500 p-2 rounded-xl transition-all border border-transparent hover:border-rose-500/30"
                                disabled={placing}
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>
                );
             })
          )}
        </div>

        {betSlip.length > 0 && (
            <div className="bg-slate-800 p-6 pb-10 border-t border-slate-700 rounded-t-3xl shadow-2xl">
                <div className="flex justify-between text-xs mb-3 text-slate-500 uppercase font-black tracking-widest">
                    <span>Total Combined Odds</span>
                    <span className="font-bold text-brand-400">{totalOdds.toFixed(2)}</span>
                </div>
                
                <div className="bg-slate-950 rounded-2xl p-1 flex items-center mb-6 border border-slate-700 focus-within:border-brand-500 transition-all">
                    <span className="text-slate-500 px-4 text-sm font-bold">STAKE</span>
                    <div className="flex-1 flex items-center">
                        <span className="text-slate-600 font-bold ml-1">$</span>
                        <input 
                            type="number" 
                            value={stake}
                            onChange={(e) => setStake(parseFloat(e.target.value) || 0)}
                            className="bg-transparent flex-1 text-right text-white font-black text-xl py-3 px-4 outline-none placeholder-slate-700"
                            disabled={placing}
                        />
                    </div>
                </div>

                <div className="flex justify-between items-center mb-6 px-1">
                    <span className="text-slate-400 font-bold text-sm uppercase tracking-wider">Potential Return</span>
                    <span className="text-emerald-400 font-black text-3xl drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]">${returns.toFixed(2)}</span>
                </div>

                <button 
                    onClick={handlePlaceBet}
                    disabled={placing || stake <= 0}
                    className={`w-full py-4 rounded-2xl font-black text-xl transition-all active:scale-[0.98] ${placing || stake <= 0 ? 'bg-slate-700 text-slate-500 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-xl shadow-brand-500/30 ring-1 ring-white/10'}`}
                >
                    {placing ? (
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            <span>PROCESSING...</span>
                        </div>
                    ) : 'PLACE BET'}
                </button>
            </div>
        )}
      </div>
    </>
  );
};
