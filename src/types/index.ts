import type { Timestamp } from 'firebase/firestore';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// ---------- Characters ----------
export type CharacterId = 'default' | 'brown' | 'white' | 'golden';

export interface Character {
  id: CharacterId;
  name: string;
  color: string;
  price: number;
}

// ---------- Firestore documents ----------

// users/{uid}
export interface UserProfile {
  username: string;
  email: string;
  profileImage: string;
  selectedCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  bestScore: number;
  totalGames: number;
  coins: number; // coins the player can spend
  totalCoins: number; // all coins ever collected
  totalDistance: number;
  createdAt?: Timestamp;
}

// gameSessions/{id}
export interface GameSession {
  id: string; // document id (added when reading)
  gameId: string;
  userId: string;
  score: number;
  coinsCollected: number;
  distance: number;
  duration: number; // seconds
  note: string;
  createdAt?: Timestamp;
}

// leaderboard/{uid}
export interface LeaderboardEntry {
  id: string; // document id = user id
  username: string;
  bestScore: number;
  character: CharacterId;
}

// ---------- Game ----------
export type LaneType = 'grass' | 'road' | 'river';

// A car (on a road) or a log (on a river)
export interface Mover {
  x: number;
  w: number;
}

export interface Lane {
  row: number;
  type: LaneType;
  items: Mover[];
  trees: number[];
  coins: number[];
  speed: number;
  dir: 1 | -1;
}

export interface GameWorld {
  lanes: Record<number, Lane>;
  player: { x: number; row: number };
  maxRow: number;
  coins: number;
  time: number;
  alive: boolean;
  deathReason: string;
}

export type GameStatus = 'idle' | 'playing' | 'paused' | 'over';

// Result of one finished game (score = rows crossed)
export interface GameResult {
  score: number;
  coins: number;
  distance: number;
  duration: number;
  reason: string;
}

// ---------- Settings ----------
export interface Settings {
  sound: boolean;
  music: boolean;
  vibration: boolean;
}

// ---------- Navigation ----------
export type TabParamList = {
  Home: undefined;
  Characters: undefined;
  Leaderboard: undefined;
  History: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: NavigatorScreenParams<TabParamList>;
  Game: undefined;
};

// Props for screens that are inside the stack
export type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;
export type RegisterScreenProps = NativeStackScreenProps<RootStackParamList, 'Register'>;
export type GameScreenProps = NativeStackScreenProps<RootStackParamList, 'Game'>;

// Props for a tab screen that can also open stack screens (like Game)
export type HomeScreenProps = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;
