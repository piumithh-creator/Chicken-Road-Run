const assert = require('node:assert/strict');
const test = require('node:test');

const enginePath = process.env.CHICKEN_GAME_ENGINE_PATH;
if (!enginePath) {
  throw new Error('CHICKEN_GAME_ENGINE_PATH must point to the compiled game engine.');
}

const {
  getLevel,
  makeLane,
  movePlayer,
  newGame,
  updateGame,
} = require(enginePath);

function setLane(game, row, type, overrides = {}) {
  game.lanes[row] = {
    row,
    type,
    items: [],
    trees: [],
    coins: [],
    speed: 0,
    dir: 1,
    ...overrides,
  };
}

test('keeps safe starting rows clear and increases difficulty by distance', () => {
  for (let row = 0; row < 3; row += 1) {
    assert.equal(makeLane(row).type, 'grass');
  }

  assert.equal(getLevel(14), 0);
  assert.equal(getLevel(15), 1);
});

test('blocks tree movement, collects each coin once, and preserves the best row', () => {
  const game = newGame();
  setLane(game, 1, 'grass', { trees: [5], coins: [4] });

  movePlayer(game, 0, 1);
  assert.equal(game.coins, 1);
  assert.deepEqual(game.lanes[1].coins, []);

  movePlayer(game, 1, 0);
  assert.equal(game.player.x, 4);
  movePlayer(game, 0, -1);
  movePlayer(game, 0, 1);
  assert.equal(game.coins, 1);
  assert.equal(game.maxRow, 1);
});

test('ends the game when landing on a car or an unsupported river cell', () => {
  const roadGame = newGame();
  setLane(roadGame, 1, 'road', { items: [{ x: 4, w: 1 }] });
  movePlayer(roadGame, 0, 1);
  assert.equal(roadGame.alive, false);
  assert.equal(roadGame.deathReason, 'A car hit you!');

  const riverGame = newGame();
  setLane(riverGame, 1, 'river');
  movePlayer(riverGame, 0, 1);
  assert.equal(riverGame.alive, false);
  assert.equal(riverGame.deathReason, 'You fell in the river!');
});

test('carries the player with a log and detects traffic collisions during updates', () => {
  const riverGame = newGame();
  riverGame.player = { x: 4, row: 1 };
  riverGame.maxRow = 1;
  setLane(riverGame, 1, 'river', {
    items: [{ x: 4, w: 2 }],
    speed: 1,
  });

  updateGame(riverGame, 0.1);
  assert.equal(riverGame.alive, true);
  assert.ok(Math.abs(riverGame.player.x - 4.1) < 1e-9);

  const roadGame = newGame();
  roadGame.player = { x: 4, row: 1 };
  setLane(roadGame, 1, 'road', { items: [{ x: 4.1, w: 0.8 }] });
  updateGame(roadGame, 0.04);
  assert.equal(roadGame.alive, false);
});

test('starts a new run with reset score, coins, and player position', () => {
  const game = newGame();
  movePlayer(game, 0, 1);
  const restarted = newGame();

  assert.deepEqual(restarted.player, { x: 4, row: 0 });
  assert.equal(restarted.maxRow, 0);
  assert.equal(restarted.coins, 0);
  assert.equal(restarted.alive, true);
});
