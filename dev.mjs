import { spawn, execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { setTimeout as delay } from 'node:timers/promises';

const backend = 'lms-backend';
const frontend = 'lms-frontend';
const url = 'http://localhost:3000';
const children = new Set();
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill();
  setTimeout(() => {
    for (const child of children) child.kill('SIGKILL');
  }, 2500).unref();
  process.exitCode = code;
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(0));

function run(cwd, args, env = {}, server = false) {
  return new Promise((resolve, reject) => {
    if (stopping) return reject(new Error('Stopped'));
    const child = spawn(process.execPath, args, {
      cwd, stdio: 'inherit', env: { ...process.env, ...env },
    });
    children.add(child);
    child.once('error', reject);
    child.once('exit', code => {
      children.delete(child);
      if (server && !stopping) stop(code || 1);
      if (code === 0) resolve();
      else reject(new Error(cwd + ' stopped. Check the output above.'));
    });
  });
}

async function credentials() {
  if (existsSync(backend + '/.env.filess') || process.env.FILESS_URL) return {};
  if (!process.stdin.isTTY) throw new Error('Run npm run dev in an interactive terminal for initial setup.');
  const rl = createInterface({
    input: process.stdin, terminal: true,
    output: new Writable({ write(chunk, encoding, done) { done(); } }),
  });
  rl.on('SIGINT', () => { rl.close(); process.exit(130); });
  process.stdout.write('Paste the private Filess MySQL URI (hidden), then press Enter: ');
  try {
    return { FILESS_URL: (await rl.question('')).trim() };
  } finally {
    rl.close();
    console.log();
  }
}

function openChrome() {
  const [program, ...args] = process.platform === 'darwin'
    ? ['open', '-a', 'Google Chrome', url]
    : process.platform === 'win32'
      ? ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command',
         "Start-Process -FilePath 'chrome.exe' -ArgumentList '" + url + "' -ErrorAction Stop"]
      : ['google-chrome', url];
  execFile(program, args, error => {
    if (error) console.warn('Chrome could not open. Visit ' + url);
  });
}

async function main() {
  for (const dir of [backend, frontend]) {
    if (!existsSync(dir + '/node_modules/.package-lock.json')) {
      await run(dir, [process.env.npm_execpath, 'ci']);
    }
  }
  await run(backend, ['scripts/check-shared.js'], await credentials());
  const env = { PORT: '5050', CORS_ORIGIN: url, APP_URL: url, FILESS_URL: undefined };
  const servers = [
    run(backend, ['--env-file=.env.filess', 'server.js'], env, true),
    run(frontend, ['node_modules/vite/bin/vite.js', '--strictPort', '--port', '3000'],
      { FILESS_URL: undefined, VITE_API_URL: 'http://localhost:5050/api/v1' }, true),
  ];
  const ready = async () => {
    for (let i = 0; i < 100 && !stopping; i++) {
      await delay(250);
      try {
        const [health, page] = await Promise.all(['http://localhost:5050/health', url]
          .map(address => fetch(address, { signal: AbortSignal.timeout(1500) })));
        if (health.ok && (await health.json()).success && page.ok &&
            (await page.text()).includes('/@vite/client') && !stopping) {
          openChrome();
          return;
        }
      } catch { /* Waiting for the servers to listen. */ }
    }
    if (!stopping) throw new Error('Servers did not become ready on ports 3000 and 5050.');
  };
  await Promise.all([...servers, ready()]);
}
main().catch(error => {
  if (!stopping) console.error(error.message);
  stop(1);
});
