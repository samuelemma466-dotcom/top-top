import React, { useState, useRef } from 'react';
import { useApp } from '../context';
import { RotateCw, Coins } from 'lucide-react';

// European Roulette: 0-36
const WHEEL_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

export const Roulette = () => {
  const { user, deposit } = useApp();
  const [betAmount, setBetAmount] = useState(10);
  const [selectedBet, setSelectedBet] = useState<string | null>(null); // 'red', 'black', 'even', 'odd', '0', '1-18', etc.
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [message, setMessage] = useState("Place your bet");
  
  // Wheel rotation state (degrees)
  const [rotation, setRotation] = useState(0);

  const getNumberColor = (num: number) => {
    if (num === 0) return 'green';
    // Standard roulette color logic
    const reds = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
    return reds.includes(num) ? 'red' : 'black';
  };

  const handleSpin = async () => {
    if (!user || user.balance < betAmount || !selectedBet || isSpinning) return;

    deposit(-betAmount);
    setIsSpinning(true);
    setMessage("Spinning...");
    setResult(null);

    // Determine outcome
    const winningIndex = Math.floor(Math.random() * WHEEL_NUMBERS.length);
    const winningNumber = WHEEL_NUMBERS[winningIndex];

    // Calculate rotation
    const segmentAngle = 360 / 37;
    const offset = winningIndex * segmentAngle;
    const spins = 360 * 8; // 8 full spins
    const finalRotation = rotation + spins + offset + (Math.random() * 10); // Add some drift
    
    setRotation(finalRotation);

    // Wait for animation
    setTimeout(() => {
      setIsSpinning(false);
      setResult(winningNumber);
      checkWin(winningNumber);
    }, 4000); 
  };

  const checkWin = (num: number) => {
    let won = false;
    let multiplier = 0;
    const color = getNumberColor(num);

    if (selectedBet === 'red' && color === 'red') { won = true; multiplier = 2; }
    else if (selectedBet === 'black' && color === 'black') { won = true; multiplier = 2; }
    else if (selectedBet === 'even' && num !== 0 && num % 2 === 0) { won = true; multiplier = 2; }
    else if (selectedBet === 'odd' && num !== 0 && num % 2 !== 0) { won = true; multiplier = 2; }
    else if (selectedBet === '0' && num === 0) { won = true; multiplier = 36; }
    else if (selectedBet === '1-18' && num >= 1 && num <= 18) { won = true; multiplier = 2; }
    else if (selectedBet === '19-36' && num >= 19 && num <= 36) { won = true; multiplier = 2; }

    if (won) {
      const winAmt = betAmount * multiplier;
      deposit(winAmt);
      setMessage(`WIN! ${num} (${color.toUpperCase()}) +$${winAmt}`);
    } else {
      setMessage(`RESULT: ${num} (${color.toUpperCase()})`);
    }
  };

  const BetOption = ({ id, label, colorClass, colSpan = "col-span-2" }: { id: string, label: string, colorClass?: string, colSpan?: string }) => {
      const isSelected = selectedBet === id;
      
      let baseStyle = "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500";
      if (colorClass) baseStyle = colorClass;

      let selectedStyle = "";
      if (isSelected) {
          selectedStyle = "ring-2 ring-white z-10 transform scale-[0.98]";
          if (!colorClass) selectedStyle += " bg-slate-700 border-slate-500 text-white";
      }

      return (
        <button
            disabled={isSpinning}
            onClick={() => setSelectedBet(id)}
            className={`${colSpan} py-3 rounded-lg font-bold text-xs uppercase tracking-wider border transition-all shadow-sm ${baseStyle} ${selectedStyle} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
            {label}
        </button>
      );
  };

  return (
    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 shadow-2xl mb-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black italic text-white flex items-center gap-2">
             <RotateCw className="text-emerald-500" size={20} /> 
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">ROULETTE</span>
          </h2>
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 shadow-inner">
            <Coins size={14} className="text-brand-400" />
            <span className="text-xs font-bold text-white font-mono">${user?.balance.toFixed(2)}</span>
        </div>
      </div>

      {/* Visual Wheel */}
      <div className="relative h-48 overflow-hidden bg-black rounded-xl mb-6 border border-slate-800 flex items-center justify-center shadow-[inset_0_0_40px_rgba(0,0,0,0.8)]">
           {/* Pointer */}
           <div className="absolute top-0 z-20 w-4 h-6 bg-gradient-to-b from-neon to-rose-500 clip-path-triangle drop-shadow-lg" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}></div>
           
           {/* Spinning Disc */}
           <div 
             className="w-64 h-64 rounded-full border-[8px] border-slate-900 bg-[conic-gradient(var(--tw-gradient-stops))] from-emerald-600 via-rose-600 to-slate-900 shadow-2xl relative"
             style={{ 
               transform: `rotate(-${rotation}deg)`, 
               transition: isSpinning ? 'transform 4s cubic-bezier(0.15, 0.8, 0.15, 1)' : 'none' 
             }}
           >
               {/* Center Cap */}
               <div className="absolute inset-0 rounded-full border-4 border-dashed border-white/10"></div>
               <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-slate-800 rounded-full border-4 border-slate-700 shadow-xl z-10 flex items-center justify-center">
                   <div className="w-2 h-2 bg-white/50 rounded-full"></div>
               </div>
           </div>

           {/* Result Overlay */}
           {!isSpinning && result !== null && (
             <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center animate-fade-in z-30 rounded-xl">
                <div className={`text-6xl font-black ${getNumberColor(result) === 'red' ? 'text-rose-500' : getNumberColor(result) === 'green' ? 'text-emerald-500' : 'text-white'} drop-shadow-[0_0_15px_rgba(0,0,0,0.5)] animate-pop-in`}>
                   {result}
                </div>
             </div>
           )}
      </div>

      {/* Status Message */}
      <div className="h-8 flex items-center justify-center mb-4">
         <span className={`text-sm font-bold uppercase tracking-wider ${message.includes('WIN') ? 'text-emerald-400 animate-pulse' : message.includes('LOSS') ? 'text-rose-400' : 'text-slate-400'}`}>
             {message}
         </span>
      </div>

      {/* Betting Board */}
      <div className="grid grid-cols-4 gap-2 mb-6">
          <BetOption id="0" label="0 (Green)" colorClass="bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500" colSpan="col-span-4" />
          
          <BetOption id="1-18" label="1-18" />
          <BetOption id="even" label="EVEN" />
          
          <BetOption id="red" label="RED" colorClass="bg-rose-600 border-rose-500 text-white hover:bg-rose-500" />
          <BetOption id="black" label="BLACK" colorClass="bg-slate-950 border-slate-800 text-slate-300 hover:bg-black" />
          
          <BetOption id="odd" label="ODD" />
          <BetOption id="19-36" label="19-36" />
      </div>

      {/* Controls */}
      <div className="flex gap-3">
          {/* Bet Selector */}
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800 flex items-center justify-between w-40 shadow-inner">
                <button 
                    disabled={isSpinning} 
                    onClick={() => setBetAmount(Math.max(10, betAmount - 10))} 
                    className="w-8 h-10 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-bold transition-colors flex items-center justify-center"
                >
                    -
                </button>
                <div className="flex flex-col items-center px-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Bet</span>
                    <span className="text-white font-mono font-bold text-lg leading-none">${betAmount}</span>
                </div>
                <button 
                    disabled={isSpinning} 
                    onClick={() => setBetAmount(betAmount + 10)} 
                    className="w-8 h-10 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-bold transition-colors flex items-center justify-center"
                >
                    +
                </button>
            </div>

          <button 
             onClick={handleSpin}
             disabled={!selectedBet || isSpinning}
             className={`flex-1 rounded-lg font-black text-lg tracking-widest shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2
                ${!selectedBet || isSpinning 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/25'}`}
          >
             {isSpinning ? '...' : 'SPIN'}
          </button>
      </div>
    </div>
  );
};