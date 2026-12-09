import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

const bun = process.execPath;
const apiPort = Number(process.env.DEV_API_PORT ?? 3001);
const webPort = Number(process.env.DEV_WEB_PORT ?? 3000);
const apiHost = '127.0.0.1';
const webHost = 'localhost';

function assertPort(port, name) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be a valid TCP port.`);
  }
}

function portAvailabilityError(port, host) {
  return new Promise((resolve) => {
    const server = createServer();
    server.once('error', resolve);
    server.listen(port, host, () => {
      server.close((error) => resolve(error ?? null));
    });
  });
}

assertPort(apiPort, 'DEV_API_PORT');
assertPort(webPort, 'DEV_WEB_PORT');

if (apiPort === webPort) {
  throw new Error('DEV_API_PORT and DEV_WEB_PORT must use different ports.');
}

const unavailablePorts = await Promise.all([
  portAvailabilityError(apiPort, apiHost).then((error) => ({
    address: `${apiHost}:${apiPort}`,
    error,
  })),
  portAvailabilityError(webPort, webHost).then((error) => ({
    address: `${webHost}:${webPort}`,
    error,
  })),
]);
const portConflicts = unavailablePorts.filter(({ error }) => error !== null);

if (portConflicts.length > 0) {
  const details = portConflicts
    .map(({ address, error }) => `${address} (${error.code ?? error.message})`)
    .join(', ');
  console.error(`Cannot start development servers; required port(s) unavailable: ${details}.`);
  console.error('Stop the existing development server or set DEV_API_PORT and DEV_WEB_PORT to free ports.');
  console.error('If using alternate ports, set APP_ORIGIN to the matching frontend origin.');
  process.exitCode = 1;
} else {
  const apiProxyTarget =
    process.env.DEV_API_PROXY_TARGET || `http://${apiHost}:${apiPort}`;
  const processes = [];
  let stopping = false;
  const stop = (exitCode = 0) => {
    if (stopping) return;
    stopping = true;
    for (const child of processes) {
      if (child.exitCode === null) child.kill('SIGTERM');
    }
    process.exitCode = exitCode;
  };

  const startProcess = (args, env) => {
    const child = spawn(bun, args, { stdio: 'inherit', env });
    processes.push(child);
    child.on('error', (error) => {
      console.error('Development process failed to start:', error.message);
      stop(1);
    });
    child.on('exit', (code) => {
      if (!stopping) {
        console.error(`Development process exited unexpectedly with code ${code ?? 'unknown'}.`);
        stop(code ?? 1);
      }
    });
    return child;
  };

  process.on('SIGINT', () => stop());
  process.on('SIGTERM', () => stop());

  const apiServer = startProcess(['run', 'standalone/server.ts'], {
    ...process.env,
    HOST: apiHost,
    PORT: String(apiPort),
  });
  const wait = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds));

  try {
    const readyBy = Date.now() + 15_000;
    let lastHealthError = 'no response';
    let apiReady = false;

    while (!stopping && Date.now() < readyBy) {
      if (apiServer.exitCode !== null) break;
      try {
        const response = await fetch(`http://${apiHost}:${apiPort}/api/health`, {
          signal: AbortSignal.timeout(1_000),
        });
        if (response.ok) {
          const result = await response.json();
          if (result?.data?.status === 'ok') {
            apiReady = true;
            break;
          }
          lastHealthError = `unexpected health response (HTTP ${response.status})`;
        } else {
          lastHealthError = `HTTP ${response.status}`;
        }
      } catch (error) {
        lastHealthError = error instanceof Error ? error.message : 'unknown error';
      }
      await wait(200);
    }

    if (apiReady && !stopping) {
      console.info(`API ready at http://${apiHost}:${apiPort}; starting Vite.`);
      startProcess(
        ['x', 'vite', '--host', webHost, '--port', String(webPort), '--strictPort'],
        { ...process.env, API_PROXY_TARGET: apiProxyTarget },
      );
    } else if (!stopping && apiServer.exitCode === null) {
      throw new Error(
        `API did not become ready at http://${apiHost}:${apiPort}/api/health: ${lastHealthError}.`,
      );
    }
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : 'Development API startup failed.',
    );
    stop(1);
  }
}
