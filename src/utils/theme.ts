// Colors and shared sizes used by every screen
export const colors = {
  grass: '#7ac74f',
  grassDark: '#5fa83a',
  road: '#4a4e57',
  river: '#4aa8e0',
  sky: '#e8f6ff',
  ink: '#2b2d42',
  card: '#ffffff',
  primary: '#ff7a1a',
  primaryDark: '#d95f00',
  gold: '#ffc400',
  danger: '#e63946',
  muted: '#7b8094',
};

import type { Character } from '../types';

export const characters: Character[] = [
  { id: 'default', name: 'Default Chicken', color: '#f7efe0', price: 0 },
  { id: 'brown', name: 'Brown Chicken', color: '#a0622d', price: 20 },
  { id: 'white', name: 'White Chicken', color: '#ffffff', price: 50 },
  { id: 'golden', name: 'Golden Chicken', color: '#ffc400', price: 100 },
];

export function getCharacter(id?: string): Character {
  return characters.find((c) => c.id === id) || characters[0];
}
