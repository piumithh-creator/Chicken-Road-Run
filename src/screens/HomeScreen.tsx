import { View, Text, StyleSheet } from 'react-native';
import {
  Screen,
  Title,
  Button,
  Card,
  ErrorText,
  Loading,
} from '../components/UI';
import Chicken from '../components/Chicken';
import { usePlayer } from '../contexts/PlayerContext';
import useLayout from '../utils/useLayout';
import { colors, getCharacter } from '../utils/theme';
import type { HomeScreenProps } from '../types';

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { profile, loading, error } = usePlayer();
  const { device } = useLayout();
  if (loading) return <Loading />;
  if (!profile) {
    return (
      <Screen>
        <ErrorText>{error ?? 'Your profile is unavailable.'}</ErrorText>
      </Screen>
    );
  }
  const big = device === 'phone' ? 110 : 150;

  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Text style={styles.hello}>Hi, {profile.username}!</Text>
      <View style={{ alignItems: 'center', marginVertical: 12 }}>
        <Chicken color={getCharacter(profile.selectedCharacter).color} size={big} />
        <Title style={{ marginTop: 8 }}>Chicken Road Run</Title>
      </View>

      <View style={styles.row}>
        <Card style={styles.stat}><Text style={styles.value}>{profile.bestScore}</Text><Text style={styles.label}>Best score</Text></Card>
        <Card style={styles.stat}><Text style={styles.value}>🪙 {profile.coins}</Text><Text style={styles.label}>Coins</Text></Card>
      </View>

      <Button title="PLAY" onPress={() => navigation.navigate('Game')} style={{ marginBottom: 10 }} />
      <Button title="Choose Character" onPress={() => navigation.navigate('Characters')} color="#2a9d8f" style={{ marginBottom: 10 }} />
      <View style={styles.row}>
        <Button title="Leaderboard" onPress={() => navigation.navigate('Leaderboard')} color="#457b9d" style={{ flex: 1, marginRight: 5 }} />
        <Button title="Profile" onPress={() => navigation.navigate('Profile')} color="#9b5de5" style={{ flex: 1, marginLeft: 5 }} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hello: { fontSize: 18, fontWeight: '700', color: colors.muted, textAlign: 'center' },
  row: { flexDirection: 'row', marginBottom: 10 },
  stat: { flex: 1, marginHorizontal: 5, alignItems: 'center' },
  value: { fontSize: 26, fontWeight: '900', color: colors.ink },
  label: { color: colors.muted },
});
