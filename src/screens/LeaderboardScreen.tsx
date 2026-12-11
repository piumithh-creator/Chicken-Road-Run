import { useCallback, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, Title, Card, ErrorText, Loading } from '../components/UI';
import { getLeaderboard } from '../services/gameService';
import { useAuth } from '../contexts/AuthContext';
import { colors } from '../utils/theme';
import type { LeaderboardEntry } from '../types';

export default function LeaderboardScreen() {
  const { user } = useAuth();
  const [players, setPlayers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Reload every time the screen is opened
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError('');
      getLeaderboard()
        .then((entries) => {
          if (active) setPlayers(entries);
        })
        .catch(() => {
          if (active) setError('Could not load the leaderboard.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [])
  );

  if (loading) return <Loading />;

  return (
    <Screen>
      <Title>Leaderboard</Title>
      <ErrorText>{error}</ErrorText>
      {players.length === 0 && !error && <Text style={styles.empty}>No scores yet. Play a game to be first!</Text>}
      {players.map((p, index) => (
        <Card key={p.id} style={[styles.row, p.id === user?.uid && { borderColor: colors.primary, borderWidth: 2 }]}>
          <Text style={styles.rank}>{index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}</Text>
          <Text style={styles.name}>{p.username}</Text>
          <Text style={styles.score}>{p.bestScore}</Text>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  rank: { width: 44, fontSize: 20, fontWeight: '900', color: colors.ink },
  name: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.ink },
  score: { fontSize: 20, fontWeight: '900', color: colors.primaryDark },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 30 },
});
