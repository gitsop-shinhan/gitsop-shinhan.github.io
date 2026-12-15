import net from 'node:net';
import { spawn } from 'node:child_process';

const resolveBasePort = () => {
  const raw = Number(process.env.STORYBOOK_PORT ?? '6007');
  if (!Number.isFinite(raw) || raw <= 0) {
    return 6007;
  }
  return Math.floor(raw);
};

const PORT_CHECK_UNSUPPORTED = 'PORT_CHECK_UNSUPPORTED';

const isPortAvailable = async (port) =>
  new Promise((resolve) => {
    const tester = net.createServer();

    tester.once('error', (error) => {
      if (error?.code === 'EPERM' || error?.code === 'EACCES') {
        resolve(PORT_CHECK_UNSUPPORTED);
        return;
      }
      resolve(false);
    });
    tester.once('listening', () => {
      tester.close(() => resolve(true));
    });

    tester.listen(port, '0.0.0.0');
  });

const findAvailablePort = async (basePort, maxAttempts = 20) => {
  for (let offset = 0; offset < maxAttempts; offset += 1) {
    const candidate = basePort + offset;
    const status = await isPortAvailable(candidate);
    if (status === true) {
      return candidate;
    }
    if (status === PORT_CHECK_UNSUPPORTED) {
      return basePort;
    }
  }
  return undefined;
};

const run = async () => {
  const basePort = resolveBasePort();
  const resolvedPort = await findAvailablePort(basePort);
  if (!resolvedPort) {
    console.error(`[storybook] Unable to find an available port from ${basePort} to ${basePort + 19}`);
    process.exit(1);
    return;
  }

  if (resolvedPort !== basePort) {
    console.log(`[storybook] Port ${basePort} is busy. Using ${resolvedPort} instead.`);
  }

  const extraArgs = process.argv.slice(2);
  const args = ['dev', '-p', String(resolvedPort), ...extraArgs];
  const cmd = process.platform === 'win32' ? 'storybook.cmd' : 'storybook';
  const child = spawn(cmd, args, {
    stdio: 'inherit',
  });

  child.on('exit', (code) => {
    process.exit(code ?? 1);
  });
};

void run();
