import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { PlayerProvider } from './src/contexts/PlayerContext';
import { SettingsProvider } from './src/contexts/SettingsContext';
import { GameProvider } from './src/contexts/GameContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <SettingsProvider>
          <GameProvider>
            <StatusBar style="dark" />
            <AppNavigator />
          </GameProvider>
        </SettingsProvider>
      </PlayerProvider>
    </AuthProvider>
  );
}
