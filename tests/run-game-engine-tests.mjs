import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = process.cwd();
const outputDirectory = mkdtempSync(join(tmpdir(), 'chicken-road-run-tests-'));
const compiler = resolve(root, 'node_modules/typescript/bin/tsc');

function run(args, extraEnv = {}) {
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    env: { ...process.env, ...extraEnv },
    stdio: 'inherit',
  });

  if (result.error) {
    throw result.error;
  }
  return result.status ?? 1;
}

let exitCode = 1;
try {
  exitCode = run([
    compiler,
    '--ignoreConfig',
    '--target',
    'ES2020',
    '--module',
    'commonjs',
    '--outDir',
    outputDirectory,
    '--rootDir',
    root,
    '--skipLibCheck',
    'src/game/engine.ts',
  ]);

  if (exitCode === 0) {
    exitCode = run(
      ['--test', 'tests/game-engine.test.cjs'],
      {
        CHICKEN_GAME_ENGINE_PATH: join(
          outputDirectory,
          'src',
          'game',
          'engine.js'
        ),
      }
    );
  }
} finally {
  rmSync(outputDirectory, { recursive: true, force: true });
}

process.exitCode = exitCode;
