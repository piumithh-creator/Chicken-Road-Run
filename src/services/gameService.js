import {
  collection, doc, getDoc, setDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, limit, writeBatch, increment, arrayUnion, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

// ---------- USERS (profile) ----------

export async function createUserProfile(user, username) {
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
export async function ensureUserProfile(user) {
  const snap = await getDoc(doc(db, 'users', user.uid));
  if (!snap.exists()) {
    await createUserProfile(user, user.displayName || user.email.split('@')[0]);
  }
}

export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), data);
}

// Username is also shown on the leaderboard, so update both
export async function updateUsername(uid, username) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', uid), { username });
  batch.set(doc(db, 'leaderboard', uid), { username }, { merge: true });
  await batch.commit();
}

export async function buyCharacter(uid, characterId, price) {
  await updateDoc(doc(db, 'users', uid), {
    coins: increment(-price),
    unlockedCharacters: arrayUnion(characterId),
  });
}

// ---------- GAME SESSIONS (CRUD) ----------

// CREATE: save one finished game and update the player's totals in one batch
export async function saveGameSession(profile, uid, result) {
  const batch = writeBatch(db);
  const sessionRef = doc(collection(db, 'gameSessions'));

  batch.set(sessionRef, {
    gameId: sessionRef.id,
    userId: uid,
    score: result.score,
    coinsCollected: result.coins,
    distance: result.distance,
    duration: result.duration, // seconds
    note: '',
    createdAt: serverTimestamp(),
  });

  const isNewBest = result.score > profile.bestScore;
  batch.update(doc(db, 'users', uid), {
    totalGames: increment(1),
    coins: increment(result.coins),
    totalCoins: increment(result.coins),
    totalDistance: increment(result.distance),
    bestScore: isNewBest ? result.score : profile.bestScore,
  });

  if (isNewBest) {
    batch.set(doc(db, 'leaderboard', uid), {
      username: profile.username,
      bestScore: result.score,
      character: profile.selectedCharacter,
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return isNewBest;
}

// READ: only this user's sessions, newest first (sorted here so no Firestore index is needed)
export async function getGameSessions(uid) {
  const q = query(collection(db, 'gameSessions'), where('userId', '==', uid));
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  return list;
}

// UPDATE: only the note can be changed
export async function updateSessionNote(sessionId, note) {
  await updateDoc(doc(db, 'gameSessions', sessionId), { note });
}

// DELETE
export async function deleteGameSession(sessionId) {
  await deleteDoc(doc(db, 'gameSessions', sessionId));
}

// ---------- LEADERBOARD ----------

export async function getLeaderboard() {
  const q = query(collection(db, 'leaderboard'), orderBy('bestScore', 'desc'), limit(20));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
