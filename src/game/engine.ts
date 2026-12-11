// Game rules. No React code here, only plain JavaScript.
// The world is a list of lanes (rows). Row 0 is where the chicken starts.
// Sizes are in "cells". One cell = one chicken step.

import type { GameWorld, Lane, Mover } from '../types';

export const COLS = 9;
export const VISIBLE_ROWS = 11;
export const ROWS_BEHIND = 3; // rows shown below the chicken

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

// Every 15 rows the game gets harder
export function getLevel(row: number): number {
  return Math.floor(row / 15);
}

// Cars or logs, spread evenly across the lane
function makeMovers(count: number, width: number): Mover[] {
  const gap = COLS / count;
  const items: Mover[] = [];
  for (let i = 0; i < count; i++) {
    items.push({ x: i * gap + Math.random() * 0.5, w: width });
  }
  return items;
}

export function makeLane(row: number): Lane {
  const level = getLevel(row);
  const lane: Lane = { row, type: 'grass', items: [], trees: [], coins: [], speed: 0, dir: 1 };
  if (row < 3) return lane; // safe start area

  const pick = Math.random();
  if (pick < 0.3) {
    lane.type = 'grass';
    for (let col = 0; col < COLS; col++) {
      const free = col === 4 && row < 8; // keep the middle open
      if (!free && Math.random() < 0.15) lane.trees.push(col);
      else if (Math.random() < 0.1) lane.coins.push(col);
    }
  } else if (pick < 0.75) {
    lane.type = 'road';
    lane.dir = Math.random() < 0.5 ? 1 : -1;
    lane.speed = 1.5 + level * 0.3 + Math.random() * 1.5;
    lane.items = makeMovers(randomInt(1, 3), 1.2 + Math.random() * 0.6);
    // a few coins on the road to reward risk
    if (Math.random() < 0.2) lane.coins.push(randomInt(0, COLS - 1));
  } else {
    lane.type = 'river';
    lane.dir = Math.random() < 0.5 ? 1 : -1;
    lane.speed = 1 + level * 0.2 + Math.random();
    lane.items = makeMovers(3, 2); // logs
  }
  return lane;
}

export function newGame(): GameWorld {
  const lanes: Record<number, Lane> = {};
  for (let r = 0; r < 25; r++) lanes[r] = makeLane(r);
  return {
    lanes,
    player: { x: 4, row: 0 }, // x can be a decimal when riding a log
    maxRow: 0,
    coins: 0,
    time: 0, // seconds played
    alive: true,
    deathReason: '',
  };
}

// Is the middle of the chicken on top of a log?
function logUnder(lane: Lane, x: number): Mover | undefined {
  const center = x + 0.5;
  return lane.items.find((log) => center >= log.x && center <= log.x + log.w);
}

function hitsCar(lane: Lane, x: number): boolean {
  // Chicken is a bit narrower than a cell so near misses feel fair
  const left = x + 0.2;
  const right = x + 0.8;
  return lane.items.some((car) => left < car.x + car.w && right > car.x);
}

function die(game: GameWorld, reason: string): void {
  game.alive = false;
  game.deathReason = reason;
}

function collectCoin(game: GameWorld): void {
  const lane = game.lanes[game.player.row];
  const col = Math.round(game.player.x);
  const index = lane.coins.indexOf(col);
  if (index !== -1 && lane.type !== 'river') {
    lane.coins.splice(index, 1); // removed so it can only be collected once
    game.coins += 1;
  }
}

// Called when the chicken lands in a new place
function checkLanding(game: GameWorld): void {
  const lane = game.lanes[game.player.row];
  if (lane.type === 'river' && !logUnder(lane, game.player.x)) die(game, 'You fell in the river!');
  if (lane.type === 'road' && hitsCar(lane, game.player.x)) die(game, 'A car hit you!');
  if (lane.type !== 'river') collectCoin(game);
}

// dx: -1 left, 1 right. dy: 1 forward, -1 backward
export function movePlayer(game: GameWorld, dx: number, dy: number): void {
  if (!game.alive) return;
  const player = game.player;

  if (dx !== 0) {
    const newX = player.x + dx;
    if (newX < 0 || newX > COLS - 1) return;
    const lane = game.lanes[player.row];
    if (lane.type === 'grass' && lane.trees.includes(Math.round(newX))) return; // tree blocks
    player.x = newX;
  }

  if (dy !== 0) {
    const newRow = player.row + dy;
    if (newRow < 0) return;
    // never let the player walk back too far
    if (newRow < game.maxRow - ROWS_BEHIND) return;
    const lane = game.lanes[newRow];
    if (lane.type === 'grass') {
      const col = Math.round(player.x);
      if (lane.trees.includes(col)) return;
      player.x = col; // snap to the grid when leaving a log
    }
    player.row = newRow;
    if (newRow > game.maxRow) game.maxRow = newRow;
  }

  checkLanding(game);
}

// Called many times per second. dt = seconds since the last call.
export function updateGame(game: GameWorld, dt: number): void {
  if (!game.alive) return;
  game.time += dt;
  const player = game.player;
  const playerLane = game.lanes[player.row];

  // 1. Is the chicken riding a log? (check before the logs move)
  const ridingLog = playerLane.type === 'river' ? logUnder(playerLane, player.x) : null;

  // 2. Move every car and log
  Object.values(game.lanes).forEach((lane) => {
    lane.items.forEach((item) => {
      item.x += lane.speed * lane.dir * dt;
      if (lane.dir > 0 && item.x > COLS) item.x = -item.w;
      if (lane.dir < 0 && item.x < -item.w) item.x = COLS;
    });
  });

  // 3. Carry the chicken with the log, then check for danger
  if (playerLane.type === 'river') {
    if (!ridingLog) return die(game, 'You fell in the river!');
    player.x += playerLane.speed * playerLane.dir * dt;
    const center = player.x + 0.5;
    if (center < 0 || center > COLS) return die(game, 'The log carried you away!');
  }
  if (playerLane.type === 'road' && hitsCar(playerLane, player.x)) die(game, 'A car hit you!');

  // 4. Make new rows ahead and remove old rows behind
  for (let r = player.row; r < player.row + 20; r++) {
    if (!game.lanes[r]) game.lanes[r] = makeLane(r);
  }
  Object.keys(game.lanes).forEach((key) => {
    if (Number(key) < player.row - 8) delete game.lanes[Number(key)];
  });
}
