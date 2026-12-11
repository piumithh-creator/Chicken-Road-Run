import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Settings } from '../types';

interface SettingsContextValue {
  settings: Settings;
  toggle: (key: keyof Settings) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings must be used inside SettingsProvider');
  return value;
}

const defaults: Settings = { sound: true, music: true, vibration: true };

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaults);

  // Load saved settings when the app starts
  useEffect(() => {
    AsyncStorage.getItem('settings').then((saved) => {
      if (saved) setSettings({ ...defaults, ...(JSON.parse(saved) as Partial<Settings>) });
    });
  }, []);

  function save(newSettings: Settings) {
    setSettings(newSettings);
    AsyncStorage.setItem('settings', JSON.stringify(newSettings));
  }

  function toggle(key: keyof Settings) {
    save({ ...settings, [key]: !settings[key] });
  }

  function resetSettings() {
    save(defaults);
  }

  return (
    <SettingsContext.Provider value={{ settings, toggle, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
