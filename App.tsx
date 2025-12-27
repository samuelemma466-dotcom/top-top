
import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context';
import { Trophy, Gamepad2, User as UserIcon, History, Zap, Gift, ChevronLeft, Play, RotateCw, TrendingUp, Flame, ArrowUp, Mail, Lock, LogIn, UserPlus, Users, CheckCircle, Ticket, MonitorPlay } from 'lucide-react';
import { OddsButton } from './components/OddsButton';
import { BetSlipDrawer } from './components/BetSlipDrawer';
import { CrashGame } from './components/CrashGame';
import { VirtualSports } from './components/VirtualSports';
import { SlotMachine } from './components/SlotMachine';
import { Roulette } from './components/Roulette';
import { HighLow } from './components/HighLow';
import { MatchDetailView } from './components/MatchDetailView';
import { Match } from './types';

const AuthPage = () => {
    const { login, register } = useApp();
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            let success = false;
            if (mode === 'login') {
                success = await login(email, password);
            } else {
                if(!name) { setError("Name is required"); setLoading(false); return; }
                success = await register(name, email, password);
            }
            if (!success) setError("Invalid credentials or error occurred.");
        } catch (err) {
            setError("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-brand-900 via-slate-950 to-slate-950 opacity-50 z-0"></div>
            <div className="relative z-10 w-full max-w-sm">
                <div className="flex flex-col items-center mb-10 animate-slide-up">
                    <div className="w-16 h-16 bg-gradient-to-tr from-brand-500 to-neon rounded-2xl flex items-center justify-center shadow-2xl mb-4 rotate-3 border border-white/10">
                        <span className="font-black text-white text-2xl tracking-tighter">TT</span>
                    </div>
                    <h1 className="font-black text-4xl text-white tracking-tighter">TOP<span className="text-brand-400">TOP</span></h1>
                    <p className="text-slate-400 text-sm mt-2">Elite Casino & Sports Betting</p>
                </div>
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl animate-fade-in">
                    <div className="flex bg-slate-950 p-1 rounded-lg mb-6">
                        <button onClick={() => setMode('login')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${mode === 'login' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>Log In</button>
                        <button onClick={() => setMode('register')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${mode === 'register' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}>Sign Up</button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'register' && (
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-400 ml-1">Username</label>
                                <div className="bg-slate-950 border border-slate-800 rounded-lg flex items-center px-3 focus-within:border-brand-500 transition-colors">
                                    <UserIcon size={18} className="text-slate-500" />
                                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-transparent border-none focus:ring-0 text-white px-3 py-3 text-sm outline-none placeholder-slate-600" placeholder="Choose a username" />
                                </div>
                            </div>
                        )}
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 ml-1">Email Address</label>
                            <div className="bg-slate-950 border border-slate-800 rounded-lg flex items-center px-3 focus-within:border-brand-500 transition-colors">
                                <Mail size={18} className="text-slate-500" />
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent border-none focus:ring-0 text-white px-3 py-3 text-sm outline-none placeholder-slate-600" placeholder="name@example.com" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 ml-1">Password</label>
                            <div className="bg-slate-950 border border-slate-800 rounded-lg flex items-center px-3 focus-within:border-brand-500 transition-colors">
                                <Lock size={18} className="text-slate-500" />
                                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border-none focus:ring-0 text-white px-3 py-3 text-sm outline-none placeholder-slate-600" placeholder="••••••••" />
                            </div>
                        </div>
                        {error && <div className="text-rose-400 text-xs font-medium text-center bg-rose-500/10 py-2 rounded">{error}</div>}
                        <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-brand-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4">
                            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : mode === 'login' ? <><LogIn size={18} /> Log In</> : <><UserPlus size={18} /> Sign Up</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const Navbar = ({ setTab }: { setTab: (t: string) => void }) => {
  const { user, claimDailyBonus, notifications, markNotificationsRead } = useApp();
  const [jackpot, setJackpot] = useState(124593.42);
  const [showNotifs, setShowNotifs] = useState(false);
  useEffect(() => {
      const interval = setInterval(() => setJackpot(prev => prev + Math.random() * 0.05), 1000);
      return () => clearInterval(interval);
  }, []);
  const unreadCount = notifications.filter(n => !n.read).length;
  const bonusAvailable = user ? Date.now() - user.lastDailyBonus > 86400000 : false;
  return (
    <div className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setTab('sports')}>
            <div className="w-8 h-8 bg-gradient-to-tr from-brand-500 to-neon rounded-lg flex items-center justify-center">
                <span className="font-black text-white text-xs">TT</span>
            </div>
            <h1 className="font-bold text-xl tracking-tighter text-white uppercase tracking-widest">TOP<span className="text-brand-400">TOP</span></h1>
        </div>
        <div className="hidden sm:flex flex-col items-end mx-4">
            <span className="text-[10px] text-neon font-bold uppercase tracking-widest flex items-center gap-1"><Zap size={10} className="fill-neon" /> MEGA JACKPOT</span>
            <span className="text-white font-mono font-bold">${jackpot.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
        </div>
        <div className="flex items-center gap-3">
             <div className="relative">
                 <button onClick={() => { setShowNotifs(!showNotifs); if(!showNotifs) markNotificationsRead(); }} className="p-2 text-slate-400 hover:text-white transition-colors">
                     <div className="relative"><Users size={20} />{unreadCount > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 rounded-full border-2 border-slate-900 animate-pulse"></span>}</div>
                 </button>
                 {showNotifs && (
                     <>
                         <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} />
                         <div className="absolute right-0 top-12 w-72 bg-slate-800 rounded-xl border border-slate-700 shadow-2xl z-50 overflow-hidden animate-pop-in origin-top-right">
                             <div className="p-3 border-b border-slate-700 font-bold text-white text-sm flex justify-between items-center"><span>Notifications</span></div>
                             <div className="max-h-80 overflow-y-auto no-scrollbar">
                                 {notifications.length === 0 ? <div className="p-8 text-center text-slate-500 text-xs">No new notifications</div> : notifications.map(n => (
                                     <div key={n.id} className="p-3 border-b border-slate-700/50 hover:bg-slate-700/50">
                                         <div className="text-xs font-bold text-white">{n.title}</div>
                                         <div className="text-xs text-slate-400 mt-0.5">{n.message}</div>
                                     </div>
                                 ))}
                             </div>
                         </div>
                     </>
                 )}
             </div>
            {bonusAvailable && <button onClick={claimDailyBonus} className="animate-bounce p-1 bg-yellow-500/20 rounded-full border border-yellow-500 text-yellow-400"><Gift size={18} /></button>}
            <div className="bg-slate-800 px-3 py-1 rounded-full flex items-center gap-2 border border-slate-700 cursor-pointer" onClick={() => setTab('wallet')}>
                <span className="text-emerald-400 font-bold text-sm">$</span><span className="text-white font-bold text-sm">{user?.balance.toFixed(2)}</span>
            </div>
        </div>
      </div>
    </div>
  );
};

const BottomNav = ({ activeTab, setTab }: { activeTab: string, setTab: (t: string) => void }) => {
    const navItems = [
        { id: 'sports', icon: Trophy, label: 'Sports' },
        { id: 'casino', icon: Gamepad2, label: 'Casino' },
        { id: 'social', icon: Users, label: 'Social' },
        { id: 'mybets', icon: History, label: 'My Bets' },
    ];
    return (
        <div className="fixed bottom-0 w-full bg-slate-900 border-t border-slate-800 pb-safe z-50">
            <div className="flex justify-around items-center h-16">
                {navItems.map((item) => (
                    <button key={item.id} onClick={() => setTab(item.id)} className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === item.id ? 'text-brand-400' : 'text-slate-500'}`}>
                        <item.icon size={22} className={activeTab === item.id ? 'fill-current/20' : ''} />
                        <span className="text-[10px] font-medium">{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

const MatchCard: React.FC<{ match: Match, onSelect: (m: Match) => void }> = ({ match, onSelect }) => {
    const { addToSlip, betSlip } = useApp();
    return (
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 mb-3 hover:border-slate-500 transition-all cursor-pointer group" onClick={() => onSelect(match)}>
            <div className="flex justify-between text-xs text-slate-400 mb-3">
                <div className="flex items-center gap-1">
                    {match.isLive && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>}
                    <span className="uppercase font-bold">{match.sport}</span>
                    <span className="text-slate-600">•</span><span>{match.league}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="text-brand-400 font-mono">{match.time}</span>
                    <ChevronLeft size={12} className="rotate-180 text-slate-600 group-hover:text-brand-400 transition-colors" />
                </div>
            </div>
            <div className="flex justify-between items-center mb-4 text-white">
                <div className="font-bold flex-1 truncate">{match.homeTeam}</div>
                <div className="flex gap-2 font-mono font-bold bg-slate-900 px-3 py-1 rounded mx-2 border border-slate-800">
                    <span>{match.score?.home ?? 0}</span>
                    <span className="text-slate-700">-</span>
                    <span>{match.score?.away ?? 0}</span>
                </div>
                <div className="font-bold flex-1 text-right truncate">{match.awayTeam}</div>
            </div>
            <div className="grid grid-cols-3 gap-2" onClick={(e) => e.stopPropagation()}>
                {match.markets[0].selections.map(sel => (
                    <OddsButton 
                        key={sel.id} 
                        odd={sel} 
                        isSelected={betSlip.some(s => s.selectionId === sel.id && s.matchId === match.id)} 
                        onClick={() => addToSlip({ matchId: match.id, matchName: `${match.homeTeam} vs ${match.awayTeam}`, selectionId: sel.id, selectionName: sel.label === '1' ? match.homeTeam : sel.label === '2' ? match.awayTeam : 'Draw', marketName: match.markets[0].name, odd: sel.value })} 
                    />
                ))}
            </div>
        </div>
    );
};

const SportsFeed = ({ setTab, openCrash, onSelectMatch }: { setTab: (t: string) => void, openCrash: () => void, onSelectMatch: (m: Match) => void }) => {
    const { matches } = useApp();
    return (
        <div className="p-4 pb-24 space-y-4">
            <div onClick={openCrash} className="relative h-40 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-600 to-indigo-600 p-6 overflow-hidden shadow-2xl cursor-pointer group hover:scale-[1.02] transition-all border border-white/10">
                <div className="absolute top-0 right-0 p-4 opacity-30 group-hover:scale-110 transition-transform"><TrendingUp size={100} /></div>
                <div className="relative z-10 flex flex-col justify-between h-full">
                    <div>
                        <div className="flex items-center gap-2 mb-1"><Flame size={16} className="text-yellow-400 fill-yellow-400" /><span className="text-xs font-black text-white/90 uppercase tracking-[0.2em]">Hot Game</span></div>
                        <h2 className="text-3xl font-black text-white italic tracking-tighter">TOP CRASH</h2>
                        <p className="text-rose-100 text-sm font-medium">Predict the moon. Hit the jackpot.</p>
                    </div>
                    <div className="flex items-center gap-2 text-white font-bold text-sm bg-white/20 self-start px-4 py-1.5 rounded-full backdrop-blur-md">Play Now <Play size={10} fill="currentColor" /></div>
                </div>
            </div>
            <div className="flex items-center gap-2"><div className="w-1 h-4 bg-brand-400 rounded-full"></div><h3 className="text-white font-bold text-lg">Featured Matches</h3></div>
            {matches.map(m => <MatchCard key={m.id} match={m} onSelect={onSelectMatch} />)}
        </div>
    );
};

const CasinoLobby = ({ initialGame }: { initialGame: string | null }) => {
    const [selectedGame, setSelectedGame] = useState<string | null>(initialGame);
    useEffect(() => { if(initialGame) setSelectedGame(initialGame); }, [initialGame]);
    const GAMES = [
        { id: 'crash', name: 'TOP CRASH', icon: <TrendingUp size={36} />, color: 'from-pink-500 to-rose-600', players: '1.4k', desc: 'Multiplier madness' },
        { id: 'slots', name: 'CYBER SLOTS', icon: <Zap size={36} />, color: 'from-amber-400 to-orange-600', players: '856', desc: 'Classic reels' },
        { id: 'roulette', name: 'ROULETTE', icon: <RotateCw size={36} />, color: 'from-emerald-500 to-teal-700', players: '420', desc: 'European Wheel' },
        { id: 'highlow', name: 'HIGH-LO', icon: <ArrowUp size={36} />, color: 'from-violet-500 to-purple-700', players: '912', desc: 'Card guessing' },
        { id: 'virtual', name: 'V-SPORTS', icon: <MonitorPlay size={36} />, color: 'from-blue-500 to-cyan-600', players: '330', desc: 'Simulated Leagues' }
    ];
    if (selectedGame) {
        return (
            <div className="p-4 pb-24 animate-in slide-in-from-right duration-300">
                <button onClick={() => setSelectedGame(null)} className="mb-4 px-3 py-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white flex items-center gap-2"><ChevronLeft size={18} /><span className="font-bold text-sm">Lobby</span></button>
                {selectedGame === 'crash' && <CrashGame />}
                {selectedGame === 'slots' && <SlotMachine />}
                {selectedGame === 'roulette' && <Roulette />}
                {selectedGame === 'highlow' && <HighLow />}
                {selectedGame === 'virtual' && <VirtualSports />}
            </div>
        );
    }
    return (
        <div className="p-4 pb-24 grid grid-cols-2 gap-4 animate-fade-in">
            {GAMES.map(g => (
                <div key={g.id} className="bg-slate-800 rounded-2xl p-4 flex flex-col items-center border border-slate-700 shadow-xl group hover:border-slate-500 transition-all cursor-pointer" onClick={() => setSelectedGame(g.id)}>
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${g.color} flex items-center justify-center shadow-lg mb-3 group-hover:scale-105 transition-transform text-white`}>{g.icon}</div>
                    <h3 className="font-black text-white italic tracking-wider text-center">{g.name}</h3>
                    <p className="text-[10px] text-slate-500 mb-2">{g.desc}</p>
                    <div className="text-[10px] text-emerald-400 font-bold mb-3 flex items-center gap-1 bg-slate-900/50 px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>{g.players}</div>
                    <button className="w-full bg-slate-700 group-hover:bg-brand-500 text-white text-xs font-bold py-2 rounded-lg">PLAY</button>
                </div>
            ))}
        </div>
    );
};

const WalletPage = () => {
    const { user, deposit, withdraw, walletTransactions } = useApp();
    return (
        <div className="p-4 pb-24">
             <div className="bg-slate-800 rounded-xl p-6 mb-6 text-center border border-slate-700 shadow-xl">
                 <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Balance</div>
                 <div className="text-4xl font-black text-white mb-6">${user?.balance.toFixed(2)}</div>
                 <div className="grid grid-cols-2 gap-4">
                     <button onClick={() => deposit(50)} className="bg-emerald-500 text-white py-3 rounded-xl font-bold">Deposit $50</button>
                     <button onClick={() => withdraw(50)} className="bg-slate-700 text-white py-3 rounded-xl font-bold">Withdraw $50</button>
                 </div>
             </div>
             <h3 className="text-white font-bold mb-3">Transactions</h3>
             <div className="space-y-2">
                 {walletTransactions.map(t => (
                     <div key={t.id} className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex justify-between items-center text-xs">
                         <div><div className="font-bold text-white uppercase">{t.type}</div><div className="text-slate-500">{new Date(t.date).toLocaleDateString()}</div></div>
                         <div className={`font-bold ${t.type === 'win' || t.type === 'deposit' || t.type === 'bonus' ? 'text-emerald-400' : 'text-rose-400'}`}>${t.amount.toFixed(2)}</div>
                     </div>
                 ))}
             </div>
        </div>
    );
};

const MainLayout = () => {
    const { user } = useApp();
    const [activeTab, setTab] = useState('sports');
    const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
    const [initialCasinoGame, setInitialCasinoGame] = useState<string | null>(null);

    const openCrash = () => { 
        setTab('casino'); 
        setInitialCasinoGame('crash'); 
        setSelectedMatch(null);
    };

    if (!user) return <AuthPage />;

    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 font-sans">
        <Navbar setTab={(t) => { setTab(t); setInitialCasinoGame(null); setSelectedMatch(null); }} />
        <main className="max-w-md mx-auto min-h-screen bg-slate-950 border-x border-slate-900/50">
           {selectedMatch ? (
             <MatchDetailView 
                match={selectedMatch} 
                onBack={() => setSelectedMatch(null)} 
             />
           ) : (
             <>
               {activeTab === 'sports' && <SportsFeed setTab={setTab} openCrash={openCrash} onSelectMatch={setSelectedMatch} />}
               {activeTab === 'casino' && <CasinoLobby initialGame={initialCasinoGame} />}
               {activeTab === 'social' && <div className="p-10 text-center text-slate-500">Social Feed coming soon...</div>}
               {activeTab === 'mybets' && <div className="p-10 text-center text-slate-500">Your bets will appear here.</div>}
               {activeTab === 'wallet' && <WalletPage />}
             </>
           )}
        </main>
        <BetSlipDrawer />
        <BottomNav activeTab={activeTab} setTab={(t) => { setTab(t); setInitialCasinoGame(null); setSelectedMatch(null); }} />
      </div>
    );
};

export default function App() { return <AppProvider><MainLayout /></AppProvider>; }
