import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

// Every test runs twice: on the copy that lives in the browser, and against the real server on this computer.
// The server's code is expected next to this folder. Without it, only the browser copy is tested.
const backend = resolve(process.env.BACKEND ?? '../yourinternetcompanion_backend'), withServer = existsSync(join(backend, 'node_modules/wrangler'));
if (!withServer) console.log('The backend is not installed next to this folder, so only the browser copy is tested.');
const data = mkdtempSync(join(tmpdir(), 'companion-e2e-'));

export default defineConfig({
  testDir: 'tests', timeout: 60_000, workers: 1, retries: process.env.CI ? 1 : 0, reporter: 'list',
  use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: 'http://localhost:3000', trace: 'retain-on-failure' },
  projects: [{ name: 'browser' }, ...(withServer ? [{ name: 'server' }] : [])],
  webServer: [
    { command: 'npx vite build && npx vite preview --port 3000 --strictPort', url: 'http://localhost:3000', timeout: 60_000 },
    ...(withServer ? [{ command: `npx wrangler dev --port 8791 --ip 127.0.0.1 --inspector-port 0 --persist-to ${data} --var SIGN_UPS_PER_HOUR:1000 --var PICTURES:on --var ADMINS:boss`, cwd: backend, url: 'http://127.0.0.1:8791/api/v1/status', timeout: 90_000 }] : []),
  ],
});
