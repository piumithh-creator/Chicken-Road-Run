import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { createUserProfile, ensureUserProfile } from '../services/gameService';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// Turns Firebase error codes into messages a player can understand
export function friendlyError(error) {
  const messages = {
    'auth/invalid-email': 'That email address is not valid.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/user-not-found': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/network-request-failed': 'No internet connection.',
    'auth/too-many-requests': 'Too many tries. Please wait and try again.',
  };
  return messages[error.code] || 'Something went wrong. Please try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until Firebase tells us if someone is logged in

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function register(email, password, username) {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: username });
    await createUserProfile(result.user, username);
  }

  async function login(email, password) {
    const result = await signInWithEmailAndPassword(auth, email, password);
    await ensureUserProfile(result.user);
  }

  function logout() {
    return signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
