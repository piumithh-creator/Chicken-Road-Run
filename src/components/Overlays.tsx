import { View, Text, StyleSheet } from 'react-native';
import { Button, Card } from './UI';
import { colors } from '../utils/theme';
import type { GameResult } from '../types';

interface PauseProps {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

interface GameOverProps {
  result: GameResult;
  bestScore: number;
  isNewBest: boolean;
  saving: boolean;
  saveError: string;
  onRestart: () => void;
  onHome: () => void;
}

// Pause screen (shown on top of the game)
export function PauseOverlay({ onResume, onRestart, onHome }: PauseProps) {
  return (
    <View style={styles.overlay}>
      <Card style={styles.box}>
        <Text style={styles.heading}>Paused</Text>
        <Button title="Resume" onPress={onResume} style={styles.btn} />
        <Button title="Restart" onPress={onRestart} color="#2a9d8f" style={styles.btn} />
        <Button title="Home" onPress={onHome} color={colors.muted} style={styles.btn} />
      </Card>
    </View>
  );
}

// Game over screen (shown on top of the game)
export function GameOverOverlay({
  result,
  bestScore,
  isNewBest,
  saving,
  saveError,
  onRestart,
  onHome,
}: GameOverProps) {
  return (
    <View style={styles.overlay}>
      <Card style={styles.box}>
        <Text style={styles.heading}>Game Over</Text>
        <Text style={styles.reason}>{result.reason}</Text>
        {!!saveError && <Text style={styles.saveError}>{saveError}</Text>}
        {isNewBest && <Text style={styles.record}>New best score!</Text>}
        <Text style={styles.line}>Score: {result.score}</Text>
        <Text style={styles.line}>Best score: {Math.max(bestScore, result.score)}</Text>
        <Text style={styles.line}>Coins earned: {result.coins}</Text>
        <Button title="Play Again" onPress={onRestart} loading={saving} style={styles.btn} />
        <Button title="Home" onPress={onHome} color={colors.muted} disabled={saving} style={styles.btn} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 10 },
  box: { width: '100%', maxWidth: 360, alignItems: 'stretch' },
  heading: { fontSize: 30, fontWeight: '900', color: colors.ink, textAlign: 'center', marginBottom: 8 },
  reason: { textAlign: 'center', color: colors.muted, marginBottom: 8 },
  saveError: { textAlign: 'center', color: colors.danger, marginBottom: 8 },
  record: { textAlign: 'center', color: colors.primaryDark, fontWeight: '800', marginBottom: 8 },
  line: { fontSize: 18, color: colors.ink, textAlign: 'center', marginBottom: 4, fontWeight: '600' },
  btn: { marginTop: 10 },
});
