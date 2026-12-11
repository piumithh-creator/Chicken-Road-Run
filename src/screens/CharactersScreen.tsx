import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Screen, Title, Card, Button, ErrorText, Loading } from '../components/UI';
import Chicken from '../components/Chicken';
import { usePlayer } from '../contexts/PlayerContext';
import { characters, colors } from '../utils/theme';
import type { CharacterId } from '../types';

// Character selection + shop in one screen
export default function CharactersScreen() {
  const {
    profile,
    loading,
    error,
    selectCharacter,
    unlockCharacter,
  } = usePlayer();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false); // stops double taps from buying twice

  if (loading) return <Loading />;
  if (!profile) {
    return (
      <Screen>
        <ErrorText>{error ?? 'Your profile is unavailable.'}</ErrorText>
      </Screen>
    );
  }

  async function handleUnlock(id: CharacterId) {
    if (busy) return;
    setBusy(true);
    try {
      setMessage(await unlockCharacter(id));
    } catch (e) {
      setMessage('Could not unlock. Check your connection.');
    }
    setBusy(false);
  }

  return (
    <Screen>
      <Title>Characters</Title>
      <Text style={styles.coins}>Your coins: 🪙 {profile.coins}</Text>
      <ErrorText>{message}</ErrorText>
      <View style={styles.grid}>
        {characters.map((c) => {
          const unlocked = profile.unlockedCharacters.includes(c.id);
          const selected = profile.selectedCharacter === c.id;
          return (
            <Card key={c.id} style={[styles.card, selected && { borderColor: colors.primary, borderWidth: 3 }]}>
              <View style={{ opacity: unlocked ? 1 : 0.4 }}><Chicken color={c.color} size={90} /></View>
              <Text style={styles.name}>{c.name}</Text>
              {unlocked ? (
                <Button small title={selected ? 'Selected' : 'Select'} disabled={selected} onPress={() => selectCharacter(c.id)} color="#2a9d8f" />
              ) : (
                <Button small title={`Unlock 🪙 ${c.price}`} disabled={busy} onPress={() => handleUnlock(c.id)} color={profile.coins >= c.price ? colors.primary : colors.muted} />
              )}
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  coins: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', alignItems: 'center' },
  name: { fontWeight: '800', color: colors.ink, marginVertical: 8, textAlign: 'center' },
});
