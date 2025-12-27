import React, { useState, useEffect } from 'react';
import { useApp } from '../context';
import { ArrowUp, ArrowDown, HandCoins, TrendingUp } from 'lucide-react';

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

interface Card {
    rank: string;
    suit: string;
    value: number;
    color: string;
}

export const HighLow = () => {
    const { user, deposit, addNotification } = useApp();
    const [currentCard, setCurrentCard] = useState<Card | null>(null);
    const [nextCard, setNextCard] = useState<Card | null>(null);
    const [gameStatus, setGameStatus] = useState<'idle' | 'playing'>('idle');
    const [betAmount, setBetAmount] = useState(10);
    const [multiplier, setMultiplier] = useState(1.0);
    const [streak, setStreak] = useState(0);
    const [message, setMessage] = useState("Guess Higher or Lower");

    const getRandomCard = (): Card => {
        const rankIdx = Math.floor(Math.random() * RANKS.length);
        const suitIdx = Math.floor(Math.random() * SUITS.length);
        const suit = SUITS[suitIdx];
        return {
            rank: RANKS[rankIdx],
            suit: suit,
            value: rankIdx + 2, // 2=2, A=14
            color: (suit === '♥' || suit === '♦') ? 'text-rose-500' : 'text-slate-200'
        };
    };

    const startGame = () => {
        if (!user || user.balance < betAmount) return;
        deposit(-betAmount);
        setCurrentCard(getRandomCard());
        setGameStatus('playing');
        setMultiplier(1.0);
        setStreak(0);
        setNextCard(null);
        setMessage("Make your move");
    };

    const handleGuess = (guess: 'high' | 'low') => {
        if (!currentCard) return;

        const newCard = getRandomCard();
        setNextCard(newCard);

        // Wait for transition
        setTimeout(() => {
            const isHigher = newCard.value > currentCard.value;
            const isLower = newCard.value < currentCard.value;
            const isTie = newCard.value === currentCard.value;

            let won = false;
            if (guess === 'high' && isHigher) won = true;
            if (guess === 'low' && isLower) won = true;
            
            if (isTie) {
                setMessage("It's a Tie! Push.");
                // Keep playing, no multiplier increase
            } else if (won) {
                const newMult = parseFloat((multiplier * 1.3).toFixed(2)); // 30% increase per win
                setMultiplier(newMult);
                setStreak(prev => prev + 1);
                setMessage("Correct! Streak +1");
            } else {
                setGameStatus('idle');
                setMessage("Wrong! Game Over.");
                return; // Loss
            }

            setCurrentCard(newCard);
            setNextCard(null);
        }, 500);
    };

    const handleCashOut = () => {
        if (gameStatus !== 'playing') return;
        const winAmount = betAmount * multiplier;
        deposit(winAmount);
        setGameStatus('idle');
        setMessage(`Cashed out $${winAmount.toFixed(2)}`);
        addNotification('win', 'High-Lo Win', `You won $${winAmount.toFixed(2)} on High-Lo`);
    };

    return (
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 shadow-2xl mb-6 relative overflow-hidden">
            <div className="flex justify-between items-center mb-4">
                 <h2 className="text-white font-bold flex items-center gap-2 text-xl">
                    <TrendingUp className="text-brand-400" /> NEON HIGH-LO
                 </h2>
                 {gameStatus === 'playing' && (
                     <div className="bg-brand-500/20 border border-brand-500/50 text-brand-400 px-3 py-1 rounded font-mono font-bold">
                         {multiplier}x
                     </div>
                 )}
            </div>

            {/* Game Area */}
            <div className="flex justify-center items-center gap-6 h-48 mb-4">
                {/* Current Card */}
                {currentCard ? (
                    <div className="w-28 h-40 bg-slate-100 rounded-xl border-4 border-slate-300 flex flex-col items-center justify-between p-2 shadow-xl animate-pop-in">
                        <div className={`text-2xl font-bold self-start ${currentCard.color}`}>{currentCard.rank}{currentCard.suit}</div>
                        <div className={`text-6xl ${currentCard.color}`}>{currentCard.suit}</div>
                        <div className={`text-2xl font-bold self-end ${currentCard.color} rotate-180`}>{currentCard.rank}{currentCard.suit}</div>
                    </div>
                ) : (
                    <div className="w-28 h-40 bg-slate-800 rounded-xl border-2 border-dashed border-slate-600 flex items-center justify-center">
                        <span className="text-slate-600 font-bold">?</span>
                    </div>
                )}

                {/* Next Card Placeholder / Animation */}
                {nextCard && (
                     <div className="w-28 h-40 bg-slate-100 rounded-xl border-4 border-brand-400 flex flex-col items-center justify-between p-2 shadow-xl animate-slide-up absolute z-10">
                        <div className={`text-2xl font-bold self-start ${nextCard.color}`}>{nextCard.rank}{nextCard.suit}</div>
                        <div className={`text-6xl ${nextCard.color}`}>{nextCard.suit}</div>
                        <div className={`text-2xl font-bold self-end ${nextCard.color} rotate-180`}>{nextCard.rank}{nextCard.suit}</div>
                    </div>
                )}
            </div>

            <div className="text-center text-brand-400 font-bold h-6 mb-4">{message}</div>

            {/* Controls */}
            {gameStatus === 'idle' ? (
                <div className="flex gap-2">
                     <div className="bg-slate-950 p-2 rounded border border-slate-800 flex items-center gap-3 flex-1 justify-center">
                        <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} className="text-slate-500 hover:text-white font-bold text-xl">-</button>
                        <span className="text-white font-mono font-bold">${betAmount}</span>
                        <button onClick={() => setBetAmount(betAmount + 10)} className="text-slate-500 hover:text-white font-bold text-xl">+</button>
                    </div>
                    <button 
                        onClick={startGame}
                        className="flex-1 bg-brand-500 hover:bg-brand-400 text-white font-black text-lg rounded shadow-lg shadow-brand-500/20"
                    >
                        DEAL
                    </button>
                </div>
            ) : (
                <div className="space-y-2">
                    <div className="flex gap-2">
                        <button onClick={() => handleGuess('high')} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded font-bold flex items-center justify-center gap-2">
                            <ArrowUp size={20} /> HIGHER
                        </button>
                        <button onClick={() => handleGuess('low')} className="flex-1 bg-rose-500 hover:bg-rose-400 text-white py-3 rounded font-bold flex items-center justify-center gap-2">
                            <ArrowDown size={20} /> LOWER
                        </button>
                    </div>
                    <button 
                        onClick={handleCashOut}
                        className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2 rounded font-bold flex items-center justify-center gap-2 border border-slate-600"
                    >
                        <HandCoins size={16} /> CASH OUT ${(betAmount * multiplier).toFixed(2)}
                    </button>
                </div>
            )}
        </div>
    );
};