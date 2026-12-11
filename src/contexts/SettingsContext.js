import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsContext = createContext();
export const useSettings = () => useContext(SettingsContext);

const defaults = { sound: true, music: true, vibration: true };

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaults);

  // Load saved settings when the app starts
  useEffect(() => {
    AsyncStorage.getItem('settings').then((saved) => {
      if (saved) setSettings({ ...defaults, ...JSON.parse(saved) });
    });
  }, []);

  function save(newSettings) {
    setSettings(newSettings);
    AsyncStorage.setItem('settings', JSON.stringify(newSettings));
  }

  function toggle(key) {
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
