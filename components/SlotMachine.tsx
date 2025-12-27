import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context';
import { RefreshCw, Zap, AlertCircle, Coins } from 'lucide-react';

const SYMBOLS = ['🍒', '🍋', '🍇', '💎', '7️⃣', '🔔'];
const WEIGHTS = [30, 25, 20, 10, 5, 10]; // Weights corresponding to symbols

export const SlotMachine = () => {
    const { user, deposit } = useApp();
    const [reels, setReels] = useState([0, 0, 0]);
    const [isSpinning, setIsSpinning] = useState(false);
    const [bet, setBet] = useState(10);
    const [win, setWin] = useState(0);
    const [msg, setMsg] = useState("");

    // Helper to get weighted random symbol index
    const getRandomSymbolIndex = () => {
        const totalWeight = WEIGHTS.reduce((acc, w) => acc + w, 0);
        let random = Math.random() * totalWeight;
        for (let i = 0; i < WEIGHTS.length; i++) {
            if (random < WEIGHTS[i]) return i;
            random -= WEIGHTS[i];
        }
        return 0;
    };

    const handleSpin = async () => {
        if (!user || user.balance < bet || isSpinning) return;
        
        deposit(-bet);
        setIsSpinning(true);
        setWin(0);
        setMsg("");

        // Animation Loop
        let spins = 0;
        const maxSpins = 20;
        const interval = setInterval(() => {
            setReels([
                Math.floor(Math.random() * SYMBOLS.length),
                Math.floor(Math.random() * SYMBOLS.length),
                Math.floor(Math.random() * SYMBOLS.length)
            ]);
            spins++;
            if (spins >= maxSpins) {
                clearInterval(interval);
                finalizeSpin();
            }
        }, 100);
    };

    const finalizeSpin = () => {
        const r1 = getRandomSymbolIndex();
        const r2 = getRandomSymbolIndex();
        const r3 = getRandomSymbolIndex();

        setReels([r1, r2, r3]);
        setIsSpinning(false);

        // Win Logic
        let winAmount = 0;
        if (r1 === r2 && r2 === r3) {
            // 3 Match
            const symbol = SYMBOLS[r1];
            if (symbol === '7️⃣') winAmount = bet * 50;
            else if (symbol === '💎') winAmount = bet * 25;
            else if (symbol === '🔔') winAmount = bet * 15;
            else winAmount = bet * 10;
            setMsg("JACKPOT!");
        } else if (r1 === r2 || r2 === r3 || r1 === r3) {
            // 2 Match
            winAmount = bet * 1.5;
            setMsg("Nice Match!");
        }

        if (winAmount > 0) {
            setWin(winAmount);
            deposit(winAmount);
        } else {
            setMsg("Try Again");
        }
    };

    return (
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 shadow-2xl mb-6 relative overflow-hidden group">
            {/* Decorative Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,114,182,0.05)_0%,transparent_70%)] group-hover:bg-[radial-gradient(circle_at_center,rgba(244,114,182,0.1)_0%,transparent_70%)] transition-all duration-500"></div>

            {/* Header */}
            <div className="flex justify-between items-center mb-6 relative z-10">
                <h2 className="text-xl font-black italic text-white flex items-center gap-2">
                    <Zap className="text-neon fill-current" size={20} /> 
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">NEON SLOTS</span>
                </h2>
                 <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 shadow-inner">
                    <Coins size={14} className="text-brand-400" />
                    <span className="text-xs font-bold text-white font-mono">${user?.balance.toFixed(2)}</span>
                </div>
            </div>

            {/* Reels Container */}
            <div className="relative p-4 bg-slate-950 rounded-xl border border-slate-800 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] mb-6">
                 {/* Win Line Indicator */}
                 <div className="absolute top-1/2 left-2 right-2 h-0.5 bg-red-500/30 pointer-events-none z-20"></div>
                 
                <div className="flex gap-3 relative z-10">
                    {reels.map((symbolIdx, i) => (
                        <div key={i} className="flex-1 aspect-[3/4] bg-gradient-to-b from-slate-800 to-slate-900 rounded-lg border border-slate-700 flex items-center justify-center text-5xl shadow-2xl relative overflow-hidden">
                            {/* Glass Reflection */}
                            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>
                            
                            {/* Rolling Blur */}
                            {isSpinning && <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-[2px] z-10 flex items-center justify-center"><RefreshCw className="animate-spin text-slate-600" /></div>}
                            
                            <span className={`transform transition-all duration-300 ${isSpinning ? 'scale-50 opacity-50 blur-sm' : 'scale-100 opacity-100'}`}>
                                {SYMBOLS[symbolIdx]}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Win Message */}
            <div className="h-10 flex items-center justify-center mb-4 relative z-10">
                {win > 0 ? (
                    <div className="flex flex-col items-center animate-pop-in">
                        <div className="text-emerald-400 font-black text-3xl drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]">
                            +${win.toFixed(2)}
                        </div>
                        <div className="text-[10px] font-bold text-emerald-200 tracking-widest uppercase">Big Win</div>
                    </div>
                ) : (
                    <div className={`text-sm font-bold uppercase tracking-wider ${msg ? 'text-slate-300' : 'text-slate-600'}`}>
                        {msg || "Spin to Win"}
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="flex gap-3 relative z-10">
                {/* Bet Selector */}
                <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800 flex items-center justify-between w-40 shadow-inner">
                    <button 
                        disabled={isSpinning} 
                        onClick={() => setBet(Math.max(10, bet - 10))} 
                        className="w-8 h-10 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-bold transition-colors flex items-center justify-center"
                    >
                        -
                    </button>
                    <div className="flex flex-col items-center px-2">
                        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Bet</span>
                        <span className="text-white font-mono font-bold text-lg leading-none">${bet}</span>
                    </div>
                    <button 
                        disabled={isSpinning} 
                        onClick={() => setBet(bet + 10)} 
                        className="w-8 h-10 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-bold transition-colors flex items-center justify-center"
                    >
                        +
                    </button>
                </div>
                
                {/* Spin Button */}
                <button 
                    onClick={handleSpin} 
                    disabled={isSpinning || !user || user.balance < bet}
                    className={`flex-1 rounded-lg font-black text-lg tracking-widest shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2
                        ${isSpinning 
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-400 hover:to-indigo-500 text-white shadow-brand-500/25 ring-1 ring-white/10'
                        }`}
                >
                    {isSpinning ? 'SPINNING...' : 'SPIN'}
                </button>
            </div>
        </div>
    );
};