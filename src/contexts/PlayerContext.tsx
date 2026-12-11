import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';
import { getCharacter } from '../utils/theme';
import {
  updateUserProfile, updateUsername, buyCharacter, saveGameSession,
} from '../services/gameService';
import type { CharacterId, GameResult, UserProfile } from '../types';

interface PlayerContextValue {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  selectCharacter: (id: CharacterId) => Promise<void> | void;
  unlockCharacter: (id: CharacterId) => Promise<string>;
  changeUsername: (name: string) => Promise<void>;
  changeProfileImage: (image: string) => Promise<void>;
  recordGame: (result: GameResult) => Promise<boolean>;
}

const PlayerContext = createContext<PlayerContextValue | undefined>(undefined);

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error('usePlayer must be used inside PlayerProvider');
  return value;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Listen to the user's document so every screen always shows fresh data
  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        console.error('Failed to load player profile:', snapshotError);
        setProfile(null);
        setError(
          'Could not load your profile. Check your connection and try again.'
        );
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user]);

  function selectCharacter(id: CharacterId) {
    if (!user || !profile || !profile.unlockedCharacters.includes(id)) return;
    return updateUserProfile(user.uid, { selectedCharacter: id });
  }

  // Returns an error message, or '' when the purchase worked
  async function unlockCharacter(id: CharacterId): Promise<string> {
    if (!user || !profile) return 'Please log in again.';
    const price = getCharacter(id).price;
    const result = await buyCharacter(user.uid, id, price);
    if (result === 'already-unlocked') return 'Already unlocked.';
    if (result === 'not-enough-coins') return 'Not enough coins.';
    return '';
  }

  async function changeUsername(name: string) {
    if (user) await updateUsername(user.uid, name);
  }

  async function changeProfileImage(image: string) {
    if (user) await updateUserProfile(user.uid, { profileImage: image });
  }

  async function recordGame(result: GameResult): Promise<boolean> {
    if (!user || !profile) return false;
    return saveGameSession(user.uid, result);
  }

  return (
    <PlayerContext.Provider
      value={{
        profile,
        loading,
        error,
        selectCharacter,
        unlockCharacter,
        changeUsername,
        changeProfileImage,
        recordGame,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
