import { createContext, ReactNode, useContext, useState } from 'react';
import type { GameResult, GameStatus } from '../types';

interface GameContextValue {
  status: GameStatus;
  setStatus: (status: GameStatus) => void;
  score: number;
  setScore: (score: number) => void;
  coins: number;
  setCoins: (coins: number) => void;
  result: GameResult | null;
  startGame: () => void;
  finishGame: (finalResult: GameResult) => void;
}

const GameContext = createContext<GameContextValue | undefined>(undefined);

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside GameProvider');
  return value;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [result, setResult] = useState<GameResult | null>(null); // last finished game

  function startGame() {
    setScore(0);
    setCoins(0);
    setResult(null);
    setStatus('playing');
  }

  function finishGame(finalResult: GameResult) {
    setResult(finalResult);
    setStatus('over');
  }

  return (
    <GameContext.Provider
      value={{ status, setStatus, score, setScore, coins, setCoins, result, startGame, finishGame }}
    >
      {children}
    </GameContext.Provider>
  );
}
