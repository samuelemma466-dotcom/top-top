
export interface User {
  id: string;
  name: string;
  email: string;
  balance: number;
  bonusBalance: number;
  verified: boolean;
  vipLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  following: string[];
  followersCount: number;
  lastDailyBonus: number;
}

export interface Odd {
  id: string;
  label: string;
  value: number;
  prevValue?: number;
}

export interface Market {
  id: string;
  name: string;
  selections: Odd[];
}

export interface MatchStats {
  possession: [number, number]; // [Home, Away]
  shotsOnTarget: [number, number];
  corners: [number, number];
  yellowCards: [number, number];
}

export interface H2HRecord {
  date: string;
  score: { home: number; away: number };
}

export interface Match {
  id: string;
  sport: 'soccer' | 'basketball' | 'tennis' | 'virtual';
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeTeamLogo?: string;
  awayTeamLogo?: string;
  score?: { home: number; away: number };
  time: string;
  isLive: boolean;
  markets: Market[];
  stats?: MatchStats;
  h2h?: H2HRecord[];
}

export interface TeamStanding {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd: number;
  points: number;
  form: string[];
}

export interface BetSelection {
  matchId: string;
  matchName: string;
  selectionId: string;
  selectionName: string;
  marketName: string;
  odd: number;
}

export interface BetTicket {
  id: string;
  selections: BetSelection[];
  stake: number;
  totalOdds: number;
  potentialReturn: number;
  status: 'open' | 'won' | 'lost' | 'cashed_out';
  timestamp: number;
  cashOutOffer?: number;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'bet' | 'win' | 'bonus';
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  date: string;
}

export interface SocialPost {
  id: string;
  userId: string;
  username: string;
  content: string;
  timestamp: number;
  likes: number;
  isVip: boolean;
  isInfluencer?: boolean;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  text: string;
  timestamp: number;
  vipLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
}

export interface P2PChallenge {
  id: string;
  creatorId: string;
  creatorName: string;
  matchId: string;
  matchName: string;
  selectionName: string;
  stake: number;
  status: 'open' | 'matched' | 'finished';
  opponentId?: string;
  opponentName?: string;
}

export interface Notification {
  id: string;
  type: 'win' | 'social' | 'system' | 'p2p';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}
