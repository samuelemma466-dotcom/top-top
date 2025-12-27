
import React, { useState, useEffect, useRef } from 'react';
import { Play, Brain, Zap, Shield, X, CheckCircle, RefreshCw, TrendingUp } from 'lucide-react';
import { useApp } from '../context';
import { GoogleGenAI } from "@google/genai";

interface Particle {
  x: number; y: number; vx: number; vy: number; color: string; size: number;
  life: number; decay: number; shape: 'circle' | 'square' | 'diamond';
  rotation: number; rotationSpeed: number;
}

interface ProvablyFairData {
  serverSeed: string; serverSeedHash: string; clientSeed: string; nonce: number;
}

export const CrashGame = () => {
  const { user, deposit } = useApp(); 
  const [multiplier, setMultiplier] = useState(1.00);
  const [gameStatus, setGameStatus] = useState<'idle' | 'running' | 'crashed'>('idle');
  const [betAmount, setBetAmount] = useState(10);
  const [hasBet, setHasBet] = useState(false);
  const [cashedOutAt, setCashedOutAt] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [pfData, setPfData] = useState<ProvablyFairData>({
    serverSeed: '', serverSeedHash: '', clientSeed: 'client_' + Math.random().toString(36).substring(7), nonce: 0
  });
  const [lastRound, setLastRound] = useState<any>(null);
  const [showFairnessModal, setShowFairnessModal] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiPrediction, setAiPrediction] = useState<{text: string, confidence: number} | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const effectsCanvasRef = useRef<HTMLCanvasElement>(null);
  const reqRef = useRef<number>(0);
  const effectsReqRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const startTimeRef = useRef<number>(0);
  const crashPointRef = useRef<number>(0);

  const generateRandomSeed = () => {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const sha256 = async (message: string) => {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const calculateCrashPoint = (hash: string) => {
    const hex = hash.substring(0, 13);
    const h = parseInt(hex, 16);
    const e = Math.pow(2, 52);
    if (h % 33 === 0) return 1.00;
    return Math.max(1.01, Math.floor((100 * e - h) / (e - h)) / 100);
  };

  useEffect(() => {
    (async () => {
      const seed = generateRandomSeed();
      const hash = await sha256(seed);
      setPfData(prev => ({ ...prev, serverSeed: seed, serverSeedHash: hash }));
    })();
  }, []);

  const startGame = async () => {
    if (gameStatus === 'running' || !user || user.balance < betAmount) return;
    deposit(-betAmount); 
    setHasBet(true);
    setCashedOutAt(null);
    setMultiplier(1.00);
    setGameStatus('running');
    setAiPrediction(null); 
    const combo = `${pfData.serverSeed}-${pfData.clientSeed}-${pfData.nonce}`;
    const gameHash = await sha256(combo);
    crashPointRef.current = calculateCrashPoint(gameHash);
    startTimeRef.current = Date.now();
    loop();
  };

  const loop = () => {
    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    const currentMult = 1 + (elapsed * elapsed * 0.1) + (elapsed * 0.05);
    setMultiplier(currentMult);
    drawGraph(currentMult);
    if (currentMult >= crashPointRef.current) handleCrash(crashPointRef.current);
    else reqRef.current = requestAnimationFrame(loop);
  };

  const handleCrash = async (finalValue: number) => {
    if (reqRef.current) cancelAnimationFrame(reqRef.current);
    setGameStatus('crashed');
    setHasBet(false);
    setMultiplier(finalValue); 
    setHistory(prev => [finalValue, ...prev].slice(0, 10)); 
    setLastRound({ serverSeed: pfData.serverSeed, hash: pfData.serverSeedHash, crashPoint: finalValue });
    const newSeed = generateRandomSeed();
    const newHash = await sha256(newSeed);
    setPfData(prev => ({ ...prev, serverSeed: newSeed, serverSeedHash: newHash, nonce: prev.nonce + 1 }));
  };

  const handleCashOut = () => {
    if (gameStatus !== 'running' || !hasBet) return;
    setCashedOutAt(multiplier);
    deposit(betAmount * multiplier);
    setHasBet(false);
    spawnConfetti();
  };
  
  const spawnConfetti = () => {
    const canvas = effectsCanvasRef.current;
    if (!canvas) return;
    const colors = ['#10b981', '#34d399', '#fbbf24', '#ffffff', '#f472b6']; 
    for (let i = 0; i < 50; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        particlesRef.current.push({
            x: canvas.width / 2, y: canvas.height / 2,
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 3 + 2, life: 1.0, decay: Math.random() * 0.02 + 0.01,
            shape: 'circle', rotation: 0, rotationSpeed: 0
        });
    }
    if (!effectsReqRef.current) animateEffects();
  };

  const animateEffects = () => {
    const canvas = effectsCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= p.decay;
        if (p.life <= 0) { particlesRef.current.splice(i, 1); continue; }
        ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    if (particlesRef.current.length > 0) effectsReqRef.current = requestAnimationFrame(animateEffects);
    else effectsReqRef.current = 0;
  };

  const analyzeWithAi = async () => {
    if (history.length < 1) { setAiPrediction({ text: "Gathering market data...", confidence: 40 }); return; }
    setIsAnalyzing(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Recent crash outcomes: [${history.slice(0, 10).join(', ')}]. Predict the mood. Max 6 words. JSON ONLY: { "text": "...", "confidence": 0-100 }`;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        const cleanJson = response.text.replace(/```json|```/g, "").trim();
        setAiPrediction(JSON.parse(cleanJson));
    } catch (e) {
        setAiPrediction({ text: "Markets are volatile. Play safe!", confidence: 65 });
    } finally { setIsAnalyzing(false); }
  };

  const drawGraph = (current: number) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    const { width: w, height: h } = canvasRef.current;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1;
    ctx.beginPath(); for(let i=0; i<h; i+=40) { ctx.moveTo(0, i); ctx.lineTo(w, i); } ctx.stroke();
    const x = Math.min(w - 10, (current - 1) * 40); 
    const y = h - Math.min(h - 10, (current - 1) * 80);
    ctx.beginPath(); ctx.moveTo(0, h); ctx.quadraticCurveTo(x/2, h, x, y);
    ctx.lineWidth = 4; ctx.strokeStyle = '#f472b6'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  };

  useEffect(() => () => {
    if (reqRef.current) cancelAnimationFrame(reqRef.current);
    if (effectsReqRef.current) cancelAnimationFrame(effectsReqRef.current);
  }, []);

  return (
    <div className="bg-slate-900 rounded-2xl p-4 flex flex-col gap-4 shadow-2xl border border-slate-800 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-neon font-black text-xl italic flex items-center gap-2"><TrendingUp size={20} /> TOP CRASH</h2>
        <div className="flex items-center gap-2">
            <button onClick={() => setShowFairnessModal(true)} className="p-2 rounded-xl bg-slate-800 text-emerald-400"><Shield size={18} /></button>
            <div className="flex gap-1 overflow-x-auto no-scrollbar max-w-[100px]">
                {history.slice(0, 3).map((val, idx) => (
                    <div key={idx} className={`text-[9px] font-black px-2 py-0.5 rounded-full ${val >= 2 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>{val.toFixed(2)}x</div>
                ))}
            </div>
        </div>
      </div>
      <div className="relative h-56 w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800">
        <canvas ref={canvasRef} width={350} height={224} className="w-full h-full relative z-0" />
        <canvas ref={effectsCanvasRef} width={350} height={224} className="absolute inset-0 w-full h-full pointer-events-none z-10" />
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
          {gameStatus === 'running' && <div className="text-6xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{multiplier.toFixed(2)}x</div>}
          {gameStatus === 'crashed' && <div className="flex flex-col items-center animate-bounce"><div className="text-5xl font-black text-rose-500">CRASHED</div><div className="text-xl text-rose-300 font-mono font-black">@{multiplier.toFixed(2)}x</div></div>}
          {gameStatus === 'idle' && <div className="text-slate-600 font-black text-xs uppercase tracking-widest animate-pulse">Awaiting Bet</div>}
        </div>
        {cashedOutAt && <div className="absolute top-4 right-4 bg-emerald-500 text-white px-4 py-1.5 rounded-xl shadow-lg z-30 animate-pop-in"><div className="text-lg font-black">${(betAmount * cashedOutAt).toFixed(2)}</div></div>}
        {aiPrediction && <div className="absolute bottom-4 left-4 right-4 bg-brand-900/60 backdrop-blur-md p-3 rounded-xl border border-brand-500/30 flex items-center gap-3 animate-slide-up z-30"><Brain size={18} className="text-brand-400" /><div className="flex-1"><div className="text-[9px] font-black text-brand-300 uppercase">AI ANALYST</div><div className="text-xs font-bold text-white italic">"{aiPrediction.text}"</div></div></div>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col justify-center">
            <label className="text-[10px] font-black text-slate-500 uppercase mb-1">STAKE</label>
            <div className="flex items-center gap-2"><button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} className="w-8 h-8 bg-slate-700 rounded-lg text-white">-</button><input type="number" value={betAmount} onChange={(e) => setBetAmount(Math.max(1, Number(e.target.value)))} className="w-full bg-transparent text-center font-black text-xl text-white outline-none" /><button onClick={() => setBetAmount(betAmount + 10)} className="w-8 h-8 bg-slate-700 rounded-lg text-white">+</button></div>
        </div>
        {gameStatus === 'running' ? (
          <button onClick={handleCashOut} disabled={!hasBet} className={`w-full py-4 rounded-xl font-black text-xl text-white shadow-lg ${hasBet ? 'bg-emerald-500' : 'bg-slate-700'}`}>CASH OUT</button>
        ) : (
          <button onClick={startGame} className="w-full py-4 bg-brand-500 hover:bg-brand-400 text-white font-black text-xl rounded-xl shadow-lg">BET</button>
        )}
      </div>
      <button onClick={analyzeWithAi} disabled={isAnalyzing || gameStatus === 'running'} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-brand-500/20 text-brand-400 text-xs font-black uppercase tracking-widest">{isAnalyzing ? 'Analyzing...' : <><Zap size={14} /> AI PREDICTOR</>}</button>
      {showFairnessModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setShowFairnessModal(false)}>
          <div className="bg-slate-900 w-full max-w-xs rounded-2xl border border-white/10 p-5" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between mb-4"><span className="font-bold text-emerald-400 uppercase text-sm">Provably Fair</span><button onClick={() => setShowFairnessModal(false)}><X size={18} /></button></div>
            <div className="space-y-4 text-[10px]">
              <div><label className="text-slate-500 block mb-1">Server Hash</label><div className="bg-slate-950 p-2 rounded break-all text-slate-400">{pfData.serverSeedHash}</div></div>
              <div><label className="text-slate-500 block mb-1">Client Seed</label><input type="text" value={pfData.clientSeed} onChange={(e) => setPfData({...pfData, clientSeed: e.target.value})} className="w-full bg-slate-950 p-2 rounded text-white outline-none" /></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
