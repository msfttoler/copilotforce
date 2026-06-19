// Self-contained e2e runner: builds the client, boots the PartyKit server and a
// static preview, runs the solo + multiplayer smokes against real browsers, then
// tears everything down. Requires `playwright` (browsers cached locally).
import { spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const webDir = path.dirname(fileURLToPath(import.meta.url)).replace(/\/e2e$/, '');
const PARTY_PORT = 1999;
const PREVIEW_PORT = 4317;
const PARTY_HOST = `127.0.0.1:${PARTY_PORT}`;
const BASE = `http://127.0.0.1:${PREVIEW_PORT}`;

function sh(cmd, args, opts = {}) {
  return spawn(cmd, args, { cwd: webDir, stdio: 'inherit', ...opts });
}

function waitForPort(port, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryConnect = () => {
      const socket = net.connect(port, '127.0.0.1');
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - start > timeoutMs) reject(new Error(`port ${port} not ready`));
        else setTimeout(tryConnect, 300);
      });
    };
    tryConnect();
  });
}

async function build() {
  await new Promise((resolve, reject) => {
    const p = sh('npm', ['run', 'build'], { env: { ...process.env, VITE_PARTYKIT_HOST: PARTY_HOST } });
    p.on('exit', (c) => (c === 0 ? resolve() : reject(new Error('build failed'))));
  });
}

async function main() {
  console.log('› building client (VITE_PARTYKIT_HOST=' + PARTY_HOST + ')');
  await build();

  console.log('› starting servers');
  const party = sh('npx', ['partykit', 'dev', '--port', String(PARTY_PORT)], { detached: true });
  const preview = sh('npx', ['vite', 'preview', '--port', String(PREVIEW_PORT), '--host', '127.0.0.1'], {
    detached: true,
  });

  const cleanup = () => {
    for (const p of [party, preview]) {
      try {
        process.kill(-p.pid, 'SIGTERM');
      } catch {
        /* already gone */
      }
    }
  };

  let failed = false;
  try {
    await Promise.all([waitForPort(PARTY_PORT), waitForPort(PREVIEW_PORT)]);
    await new Promise((r) => setTimeout(r, 800));

    const browser = await chromium.launch();
    try {
      const { run: solo } = await import('./solo.spec.mjs');
      console.log('  ' + (await solo(browser, BASE)));
      const { run: mp } = await import('./multiplayer.spec.mjs');
      console.log('  ' + (await mp(browser, BASE)));
    } finally {
      await browser.close();
    }
    console.log('\nE2E PASSED ✓');
  } catch (e) {
    failed = true;
    console.error('\nE2E FAILED ✗\n' + (e?.stack || e?.message || e));
  } finally {
    cleanup();
  }
  process.exit(failed ? 1 : 0);
}

main();
