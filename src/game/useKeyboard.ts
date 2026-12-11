import { useEffect } from 'react';
import { Platform } from 'react-native';

// Keyboard controls (web only). Arrow keys / WASD move, Space pauses.
export default function useKeyboard(
  onMove: (dx: number, dy: number) => void,
  onPause: () => void,
  active: boolean
): void {
  useEffect(() => {
    if (Platform.OS !== 'web' || !active) return;

    function handleKey(event: KeyboardEvent) {
      // Ignore the keys while the user types in a text box
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = event.key.toLowerCase();
      const moves: Record<string, [number, number]> = {
        arrowup: [0, 1], w: [0, 1],
        arrowdown: [0, -1], s: [0, -1],
        arrowleft: [-1, 0], a: [-1, 0],
        arrowright: [1, 0], d: [1, 0],
      };

      if (moves[key] || key === ' ') {
        event.preventDefault(); // stops the page from scrolling
        if (event.repeat) return;
        if (key === ' ') onPause();
        else onMove(moves[key][0], moves[key][1]);
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey); // clean up
  }, [onMove, onPause, active]);
}
