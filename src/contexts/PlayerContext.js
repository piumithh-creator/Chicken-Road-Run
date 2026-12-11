import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';
import { getCharacter } from '../utils/theme';
import {
  updateUserProfile, updateUsername, buyCharacter, saveGameSession,
} from '../services/gameService';

const PlayerContext = createContext();
export const usePlayer = () => useContext(PlayerContext);

export function PlayerProvider({ children }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Listen to the user's document so every screen always shows fresh data
  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    setLoading(true);
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        setProfile(snap.exists() ? snap.data() : null);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [user]);

  function selectCharacter(id) {
    if (!profile.unlockedCharacters.includes(id)) return;
    return updateUserProfile(user.uid, { selectedCharacter: id });
  }

  // Returns an error message, or '' when the purchase worked
  async function unlockCharacter(id) {
    const price = getCharacter(id).price;
    if (profile.unlockedCharacters.includes(id)) return 'Already unlocked.';
    if (profile.coins < price) return 'Not enough coins.';
    await buyCharacter(user.uid, id, price);
    return '';
  }

  function changeUsername(name) {
    return updateUsername(user.uid, name);
  }

  function changeProfileImage(image) {
    return updateUserProfile(user.uid, { profileImage: image });
  }

  function recordGame(result) {
    return saveGameSession(profile, user.uid, result);
  }

  return (
    <PlayerContext.Provider
      value={{ profile, loading, selectCharacter, unlockCharacter, changeUsername, changeProfileImage, recordGame }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
