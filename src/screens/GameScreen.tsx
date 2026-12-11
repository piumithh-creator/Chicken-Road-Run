import { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, PanResponder, Vibration, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { newGame, movePlayer, updateGame, COLS, VISIBLE_ROWS } from '../game/engine';
import useKeyboard from '../game/useKeyboard';
import GameBoard from '../components/GameBoard';
import { PauseOverlay, GameOverOverlay } from '../components/Overlays';
import { useGame } from '../contexts/GameContext';
import { usePlayer } from '../contexts/PlayerContext';
import { useSettings } from '../contexts/SettingsContext';
import useLayout from '../utils/useLayout';
import { colors, getCharacter } from '../utils/theme';
import type { GameResult, GameScreenProps, GameWorld } from '../types';

const METERS_PER_ROW = 10; // distance = rows crossed x 10

export default function GameScreen({ navigation }: GameScreenProps) {
  const { status, setStatus, score, setScore, coins, setCoins, result, startGame, finishGame } = useGame();
  const { profile, recordGame } = usePlayer();
  const { settings } = useSettings();
  const { width, height, isLandscape, device } = useLayout();

  const gameRef = useRef(newGame()); // the game world lives here (not in state) so the loop stays fast
  const savedRef = useRef(false); // makes sure a game is saved only once
  const [, setTick] = useState(0); // changing this redraws the board
  const [saving, setSaving] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Start a fresh game
  const restart = useCallback(() => {
    gameRef.current = newGame();
    savedRef.current = false;
    setIsNewBest(false);
    setSaveError('');
    startGame();
  }, []);

  useEffect(() => {
    restart();
    return () => setStatus('idle'); // leaving the screen
  }, []);

  // Called after every update: sync score/coins and check for death
  function afterUpdate() {
    const game = gameRef.current;
    setScore(game.maxRow);
    setCoins(game.coins);
    setTick((t) => t + 1);
    if (!game.alive && !savedRef.current) {
      savedRef.current = true;
      endGame(game);
    }
  }

  async function endGame(game: GameWorld) {
    if (settings.vibration) Vibration.vibrate(300);
    const finalResult: GameResult = {
      score: game.maxRow,
      coins: game.coins,
      distance: game.maxRow * METERS_PER_ROW,
      duration: Math.round(game.time),
      reason: game.deathReason,
    };
    finishGame(finalResult);
    setSaving(true);
    try {
      setIsNewBest(await recordGame(finalResult));
    } catch (e) {
      console.error('Could not save game:', e);
      setSaveError('Could not save this game. Check your connection.');
    }
    setSaving(false);
  }

  // Game loop: runs only while playing, and is stopped when paused or unmounted
  useEffect(() => {
    if (status !== 'playing') return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      updateGame(gameRef.current, dt);
      afterUpdate();
    }, 40);
    return () => clearInterval(timer);
  }, [status]);

  const handleMove = useCallback((dx: number, dy: number) => {
    if (status !== 'playing') return;
    movePlayer(gameRef.current, dx, dy);
    afterUpdate();
  }, [status]);

  const togglePause = useCallback(() => {
    if (status === 'playing') setStatus('paused');
    else if (status === 'paused') setStatus('playing');
  }, [status]);

  useKeyboard(handleMove, togglePause, true);

  // Swipe (touch) and tap/click (moves forward)
  const handleMoveRef = useRef(handleMove);
  handleMoveRef.current = handleMove;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (e, g) => {
        const move = handleMoveRef.current;
        if (Math.abs(g.dx) < 15 && Math.abs(g.dy) < 15) return move(0, 1);
        if (Math.abs(g.dx) > Math.abs(g.dy)) move(g.dx > 0 ? 1 : -1, 0);
        else move(0, g.dy < 0 ? 1 : -1); // swipe up = forward
      },
    })
  ).current;

  // Board size: fit the screen, keep the same shape
  const sideControlsWidth = 190;
  const layoutGutter = 24;
  const sideControls =
    isLandscape &&
    width >= COLS * 18 + sideControlsWidth + layoutGutter;
  const compactControls = isLandscape && !sideControls;
  const controlsW = sideControls ? sideControlsWidth : 0;
  const controlsH = sideControls ? 0 : compactControls ? 100 : 170;
  const availW = Math.min(width, 1000) - layoutGutter - controlsW;
  const availH =
    height - (isLandscape ? 60 : 80) - controlsH - layoutGutter;
  const minCellSize = isLandscape ? 10 : 18;
  const cell = Math.max(
    minCellSize,
    Math.min(70, Math.floor(Math.min(availW / COLS, availH / VISIBLE_ROWS)))
  );
  const controlSize = compactControls ? 36 : 56;
  const characterColor = getCharacter(profile?.selectedCharacter).color;

  const dpad = (
    <View style={styles.dpad}>
      <ArrowButton
        size={controlSize}
        icon="chevron-up"
        onPress={() => handleMove(0, 1)}
      />
      <View style={styles.dpadRow}>
        <ArrowButton
          size={controlSize}
          icon="chevron-back"
          onPress={() => handleMove(-1, 0)}
        />
        <ArrowButton
          size={controlSize}
          icon="chevron-down"
          onPress={() => handleMove(0, -1)}
        />
        <ArrowButton
          size={controlSize}
          icon="chevron-forward"
          onPress={() => handleMove(1, 0)}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.page}>
      <View style={[styles.header, { width: cell * COLS + (isLandscape ? 0 : 0), maxWidth: '100%' }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.stat}>Score {score}</Text>
        <Text style={styles.stat}>🪙 {coins}</Text>
        <TouchableOpacity onPress={togglePause} style={styles.iconBtn}>
          <Ionicons name={status === 'paused' ? 'play' : 'pause'} size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View
        style={{
          flexDirection: sideControls ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ position: 'relative' }} {...panResponder.panHandlers}>
          <GameBoard game={gameRef.current} cell={cell} characterColor={characterColor} />
          {status === 'paused' && (
            <PauseOverlay onResume={togglePause} onRestart={restart} onHome={() => navigation.goBack()} />
          )}
          {status === 'over' && result && (
            <GameOverOverlay
              result={result}
              bestScore={profile?.bestScore || 0}
              isNewBest={isNewBest}
              saving={saving}
              saveError={saveError}
              onRestart={restart}
              onHome={() => navigation.goBack()}
            />
          )}
        </View>
        <View style={{ margin: compactControls ? 4 : 12 }}>
          {dpad}
          {device !== 'phone' && device !== 'tablet' && (
            <Text style={styles.hint}>Arrow keys / WASD to move, Space to pause</Text>
          )}
        </View>
      </View>
    </View>
  );
}

function ArrowButton({
  icon,
  onPress,
  size,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  size: number;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.arrow,
        {
          width: size,
          height: size,
          margin: size === 36 ? 2 : 3,
          borderRadius: size === 36 ? 10 : 16,
        },
      ]}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={size === 36 ? 22 : 30} color="#fff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#2b2d42', alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, minWidth: 280 },
  stat: { color: '#fff', fontSize: 20, fontWeight: '900' },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  dpad: { alignItems: 'center' },
  dpadRow: { flexDirection: 'row' },
  arrow: { width: 56, height: 56, margin: 3, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  hint: { color: '#c8cde0', textAlign: 'center', marginTop: 8, fontSize: 12 },
});
