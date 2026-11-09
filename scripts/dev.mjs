import { spawn } from 'node:child_process';

const bun = process.execPath;
const processes = [
  spawn(bun, ['run', 'standalone/server.ts'], {
    stdio: 'inherit',
    env: { ...process.env, HOST: '127.0.0.1', PORT: '3001' },
  }),
  spawn(bun, ['x', 'vite', '--host', '0.0.0.0', '--port', '3000'], {
    stdio: 'inherit',
    env: process.env,
  }),
];

let stopping = false;
const stop = (exitCode = 0) => {
  if (stopping) return;
  stopping = true;
  for (const child of processes) {
    if (child.exitCode === null) child.kill('SIGTERM');
  }
  process.exitCode = exitCode;
};

for (const child of processes) {
  child.on('error', (error) => {
    console.error('Development process failed to start:', error.message);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) stop(code ?? 1);
  });
}

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
