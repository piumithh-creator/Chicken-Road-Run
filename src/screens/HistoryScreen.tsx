import { useCallback, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, Title, Card, Button, Input, ErrorText, Loading } from '../components/UI';
import { getGameSessions, updateSessionNote, deleteGameSession } from '../services/gameService';
import { useAuth } from '../contexts/AuthContext';
import type { Timestamp } from 'firebase/firestore';
import { colors } from '../utils/theme';
import type { GameSession } from '../types';

function formatDate(timestamp?: Timestamp): string {
  if (!timestamp) return 'Just now';
  return timestamp.toDate().toLocaleString();
}

export default function HistoryScreen() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null); // session whose note is being edited
  const [noteText, setNoteText] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null); // session waiting for delete confirmation

  // READ
  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setSessions([]);
        setLoading(false);
        return;
      }

      let active = true;
      setLoading(true);
      setError('');
      getGameSessions(user.uid)
        .then((games) => {
          if (active) setSessions(games);
        })
        .catch(() => {
          if (active) setError('Could not load your games.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [user])
  );

  function startEdit(session: GameSession) {
    setEditingId(session.id);
    setNoteText(session.note || '');
  }

  // UPDATE
  async function saveNote(id: string) {
    try {
      await updateSessionNote(id, noteText.trim());
      setSessions(sessions.map((s) => (s.id === id ? { ...s, note: noteText.trim() } : s)));
      setEditingId(null);
    } catch (e) {
      setError('Could not save the note.');
    }
  }

  // DELETE
  async function remove(id: string) {
    try {
      await deleteGameSession(id);
      setSessions(sessions.filter((s) => s.id !== id));
      setDeletingId(null);
    } catch (e) {
      setError('Could not delete this game.');
    }
  }

  if (loading) return <Loading />;

  return (
    <Screen>
      <Title>Game History</Title>
      <ErrorText>{error}</ErrorText>
      {sessions.length === 0 && !error && <Text style={styles.empty}>No games yet. Press Play!</Text>}
      {sessions.map((s) => (
        <Card key={s.id}>
          <Text style={styles.score}>Score {s.score}</Text>
          <Text style={styles.info}>🪙 {s.coinsCollected} coins   •   {s.distance} m   •   {s.duration} s</Text>
          <Text style={styles.date}>{formatDate(s.createdAt)}</Text>

          {editingId === s.id ? (
            <View style={{ marginTop: 8 }}>
              <Input placeholder="Write a note" value={noteText} onChangeText={setNoteText} maxLength={100} autoCapitalize="sentences" />
              <View style={styles.row}>
                <Button small title="Save" onPress={() => saveNote(s.id)} color="#2a9d8f" />
                <Button small title="Cancel" onPress={() => setEditingId(null)} color={colors.muted} style={{ marginLeft: 8 }} />
              </View>
            </View>
          ) : (
            <View>
              {!!s.note && <Text style={styles.note}>“{s.note}”</Text>}
              <View style={[styles.row, { marginTop: 8 }]}>
                <Button small title={s.note ? 'Edit note' : 'Add note'} onPress={() => startEdit(s)} color="#457b9d" />
                {deletingId === s.id ? (
                  <>
                    <Button small title="Confirm delete" onPress={() => remove(s.id)} color={colors.danger} style={{ marginLeft: 8 }} />
                    <Button small title="Cancel" onPress={() => setDeletingId(null)} color={colors.muted} style={{ marginLeft: 8 }} />
                  </>
                ) : (
                  <Button small title="Delete" onPress={() => setDeletingId(s.id)} color={colors.danger} style={{ marginLeft: 8 }} />
                )}
              </View>
            </View>
          )}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  score: { fontSize: 22, fontWeight: '900', color: colors.ink },
  info: { color: colors.ink, marginTop: 2 },
  date: { color: colors.muted, fontSize: 12, marginTop: 2 },
  note: { marginTop: 6, fontStyle: 'italic', color: colors.ink },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 30 },
});
