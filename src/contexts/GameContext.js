import React, { createContext, useContext, useState } from 'react';

const GameContext = createContext();
export const useGame = () => useContext(GameContext);

// status: 'idle' | 'playing' | 'paused' | 'over'
export function GameProvider({ children }) {
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [result, setResult] = useState(null); // last finished game

  function startGame() {
    setScore(0);
    setCoins(0);
    setResult(null);
    setStatus('playing');
  }

  function finishGame(finalResult) {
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
