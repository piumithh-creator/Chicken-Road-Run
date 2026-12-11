
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Settings } from '../types';

interface SettingsContextValue {
  settings: Settings;
  toggle: (key: keyof Settings) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(
  undefined
);

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);

  if (!value) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }

  return value;
}

const defaults: Settings = { sound: true, music: true, vibration: true };

export function SettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<Settings>(defaults);
  const settingsRef = useRef(settings);
  const hasUserChanges = useRef(false);
  const writeQueue = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      let saved: string | null;
      try {
        saved = await AsyncStorage.getItem('settings');
      } catch (error) {
        console.error('Failed to load saved settings:', error);
        return;
      }

      if (!active || hasUserChanges.current || !saved) {
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(saved);
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
        writeQueue.current = writeQueue.current
          .then(async () => {
            if (!hasUserChanges.current) {
              await AsyncStorage.removeItem('settings');
            }
          })
          .catch((storageError: unknown) => {
            console.error('Failed to remove invalid saved settings:', storageError);
          });
        return;
      }

      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        Array.isArray(parsed) ||
        !active ||
        hasUserChanges.current
      ) {
        return;
      }

      const data = parsed as Partial<Settings>;
      const loadedSettings: Settings = {
        sound: typeof data.sound === 'boolean' ? data.sound : defaults.sound,
        music: typeof data.music === 'boolean' ? data.music : defaults.music,
        vibration:
          typeof data.vibration === 'boolean' ? data.vibration : defaults.vibration,
      };
      settingsRef.current = loadedSettings;
      setSettings(loadedSettings);
    }

    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  function save(newSettings: Settings) {
    hasUserChanges.current = true;
    settingsRef.current = newSettings;
    setSettings(newSettings);
    writeQueue.current = writeQueue.current
      .then(() =>
        AsyncStorage.setItem('settings', JSON.stringify(newSettings))
      )
      .catch((error: unknown) => {
        console.error('Failed to save settings:', error);
      });
  }

  function toggle(key: keyof Settings) {
    const newSettings = {
      ...settingsRef.current,
      [key]: !settingsRef.current[key],
    };
    save(newSettings);
  }

  function resetSettings() {
    save(defaults);
  }

  return (
    <SettingsContext.Provider
      value={{
        settings,
        toggle,
        resetSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}
