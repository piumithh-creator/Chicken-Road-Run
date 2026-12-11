import {
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  runTransaction,
  increment,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../firebase/config';
import type { CharacterId, GameResult, GameSession, LeaderboardEntry, UserProfile } from '../types';

// ---------- USERS (profile) ----------

export async function createUserProfile(user: User, username: string): Promise<void> {
  await setDoc(doc(db, 'users', user.uid), {
    username,
    email: user.email,
    profileImage: '',
    selectedCharacter: 'default',
    unlockedCharacters: ['default'],
    bestScore: 0,
    totalGames: 0,
    coins: 0, // coins the player can spend
    totalCoins: 0, // all coins ever collected
    totalDistance: 0,
    createdAt: serverTimestamp(),
  });
}

// Used after login in case the profile document is missing
export async function ensureUserProfile(user: User): Promise<void> {
  const snap = await getDoc(doc(db, 'users', user.uid));
  if (!snap.exists()) {
    const fallbackName = user.displayName || (user.email ?? 'player').split('@')[0];
    await createUserProfile(user, fallbackName);
  }
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), data);
}

// Username is also shown on the leaderboard, so update both
export async function updateUsername(uid: string, username: string): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', uid), { username });
  batch.set(doc(db, 'leaderboard', uid), { username }, { merge: true });
  await batch.commit();
}

export type CharacterPurchaseResult =
  | 'purchased'
  | 'already-unlocked'
  | 'not-enough-coins';

export async function buyCharacter(
  uid: string,
  characterId: CharacterId,
  price: number
): Promise<CharacterPurchaseResult> {
  return runTransaction(db, async (transaction) => {
    const userRef = doc(db, 'users', uid);
    const snapshot = await transaction.get(userRef);

    if (!snapshot.exists()) {
      throw new Error('Cannot purchase a character without a user profile.');
    }

    const currentProfile = snapshot.data() as UserProfile;
    if (currentProfile.unlockedCharacters.includes(characterId)) {
      return 'already-unlocked';
    }
    if (currentProfile.coins < price) {
      return 'not-enough-coins';
    }

    transaction.update(userRef, {
      coins: increment(-price),
      unlockedCharacters: arrayUnion(characterId),
    });
    return 'purchased';
  });
}

// ---------- GAME SESSIONS (CRUD) ----------

// CREATE: save a finished game and update player totals atomically
export async function saveGameSession(
  uid: string,
  result: GameResult
): Promise<boolean> {
  const sessionRef = doc(collection(db, 'gameSessions'));
  const userRef = doc(db, 'users', uid);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(userRef);
    if (!snapshot.exists()) {
      throw new Error('Cannot save a game without a user profile.');
    }

    const currentProfile = snapshot.data() as UserProfile;
    const isNewBest = result.score > currentProfile.bestScore;

    transaction.set(sessionRef, {
      gameId: sessionRef.id,
      userId: uid,
      score: result.score,
      coinsCollected: result.coins,
      distance: result.distance,
      duration: result.duration,
      note: '',
      createdAt: serverTimestamp(),
    });

    transaction.update(userRef, {
      totalGames: increment(1),
      coins: increment(result.coins),
      totalCoins: increment(result.coins),
      totalDistance: increment(result.distance),
      bestScore: isNewBest ? result.score : currentProfile.bestScore,
    });

    if (isNewBest) {
      transaction.set(doc(db, 'leaderboard', uid), {
        username: currentProfile.username,
        bestScore: result.score,
        character: currentProfile.selectedCharacter,
        updatedAt: serverTimestamp(),
      });
    }

    return isNewBest;
  });
}

// READ: only this user's sessions, newest first (sorted here so no Firestore index is needed)
export async function getGameSessions(uid: string): Promise<GameSession[]> {
  const q = query(collection(db, 'gameSessions'), where('userId', '==', uid));
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => ({ ...(d.data() as Omit<GameSession, 'id'>), id: d.id }));
  list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  return list;
}

// UPDATE: only the note can be changed
export async function updateSessionNote(sessionId: string, note: string): Promise<void> {
  await updateDoc(doc(db, 'gameSessions', sessionId), { note });
}

// DELETE
export async function deleteGameSession(sessionId: string): Promise<void> {
  await deleteDoc(doc(db, 'gameSessions', sessionId));
}

// ---------- LEADERBOARD ----------

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const q = query(collection(db, 'leaderboard'), orderBy('bestScore', 'desc'), limit(20));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...(d.data() as Omit<LeaderboardEntry, 'id'>), id: d.id }));
}
