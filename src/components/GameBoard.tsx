import { View, StyleSheet } from 'react-native';
import { COLS, VISIBLE_ROWS, ROWS_BEHIND } from '../game/engine';
import { colors } from '../utils/theme';
import type { GameWorld } from '../types';
import Chicken from './Chicken';

const carColors = ['#e63946', '#457b9d', '#f4a261', '#9b5de5', '#2a9d8f'];

// Draws the visible part of the world.
interface GameBoardProps {
  game: GameWorld;
  cell: number; // size of one square in pixels
  characterColor: string;
}

export default function GameBoard({ game, cell, characterColor }: GameBoardProps) {
  const baseRow = game.player.row - ROWS_BEHIND;
  const rows = [];
  for (let i = VISIBLE_ROWS - 1; i >= 0; i--) rows.push(baseRow + i); // top to bottom

  return (
    <View style={{ width: cell * COLS, height: cell * VISIBLE_ROWS, overflow: 'hidden', borderRadius: 16, borderWidth: 3, borderColor: colors.ink }}>
      {rows.map((row) => {
        const lane = game.lanes[row];
        const bg = !lane ? colors.grass : lane.type === 'road' ? colors.road : lane.type === 'river' ? colors.river : row % 2 ? colors.grass : colors.grassDark;
        return (
          <View key={row} style={{ height: cell, backgroundColor: bg }}>
            {lane && lane.type === 'road' && <View style={[styles.dash, { top: cell / 2 - 1 }]} />}
            {lane && lane.trees.map((col) => (
              <View key={'t' + col} style={[styles.tree, { left: col * cell + cell * 0.12, width: cell * 0.76, height: cell * 0.76, top: cell * 0.12 }]} />
            ))}
            {lane && lane.coins.map((col) => (
              <View key={'c' + col} style={[styles.coin, { left: col * cell + cell * 0.25, top: cell * 0.25, width: cell * 0.5, height: cell * 0.5, borderRadius: cell * 0.25 }]} />
            ))}
            {lane && lane.items.map((item, i) =>
              lane.type === 'road' ? (
                <View key={i} style={[styles.car, { left: item.x * cell, width: item.w * cell, height: cell * 0.7, top: cell * 0.15, backgroundColor: carColors[(row + i) % carColors.length] }]}>
                  <View style={[styles.window, { [lane.dir > 0 ? 'right' : 'left']: cell * 0.1, width: cell * 0.3, height: cell * 0.4 }]} />
                </View>
              ) : (
                <View key={i} style={[styles.log, { left: item.x * cell, width: item.w * cell, height: cell * 0.7, top: cell * 0.15 }]} />
              )
            )}
            {row === game.player.row && (
              <View style={{ position: 'absolute', left: game.player.x * cell, width: cell, height: cell }}>
                <Chicken color={characterColor} size={cell} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  dash: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  tree: { position: 'absolute', backgroundColor: '#2d6a2d', borderRadius: 8 },
  coin: { position: 'absolute', backgroundColor: colors.gold, borderWidth: 2, borderColor: '#c79100' },
  car: { position: 'absolute', borderRadius: 6 },
  window: { position: 'absolute', top: '15%', backgroundColor: '#cfe8ff', borderRadius: 3 },
  log: { position: 'absolute', backgroundColor: '#8b5a2b', borderRadius: 8, borderWidth: 2, borderColor: '#5e3b17' },
});
