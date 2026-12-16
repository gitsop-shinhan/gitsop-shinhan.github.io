import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { stripVTControlCharacters } from 'node:util';

const require = createRequire(import.meta.url);
const server = spawn(process.execPath, [
  require.resolve('next/dist/bin/next'), 'dev', '--turbopack', '-p', '3050', ...process.argv.slice(2),
], { stdio: ['inherit', 'pipe', 'inherit'] });

const stop = new AbortController();
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.kill(signal));
}
server.once('exit', code => {
  stop.abort();
  process.exitCode = code ?? 1;
});

// Compile one example per dynamic route, without opening a browser or starting a session.
const repo = '/og/Gitlab/groups/platform/web/gitsop-frontend';
const batches = [
  ['/', '/login'],
  ['/og/Gitlab/dashboard', '/og/Gitlab/groups'],
  ['/og/Gitlab/merge-requests', repo],
  [`${repo}/merge-requests`, `${repo}/merge-requests/87901`],
  ['/og/Gitlab/projects/milestones', '/og/Gitlab/projects/kanban'],
];

async function warmup(port) {
  for (const routes of batches) {
    if (stop.signal.aborted) return;
    await Promise.all(routes.map(async path => {
      try {
        const response = await fetch(`http://localhost:${port}${path}`, {
          method: 'HEAD',
          redirect: 'manual',
          signal: AbortSignal.any([stop.signal, AbortSignal.timeout(60000)]),
        });
        if (!response.ok) console.warn(`[dev] ${path} returned ${response.status}`);
      } catch (error) {
        if (!stop.signal.aborted) console.warn(`[dev] Could not prepare ${path}: ${error.message}`);
      }
    }));
  }
}

server.stdout.pipe(process.stdout);
if (process.env.NEXT_DEV_WARMUP !== '0') {
  let port;
  server.stdout.on('data', chunk => {
    const line = stripVTControlCharacters(chunk.toString());
    port = line.match(/Local:\s+http:\/\/[^\s]+:(\d+)/)?.[1] ?? port;
    if (port && line.includes('Ready in')) void warmup(port);
  });
}
