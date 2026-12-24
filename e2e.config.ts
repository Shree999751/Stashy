import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      name: 'website',
      engine: web(),
      app: {
        url: 'http://127.0.0.1:3000',
        command: {
          executable: 'node',
          args: ['./node_modules/vite/bin/vite.js', 'website', '--port', '3000', '--host', '127.0.0.1'],
          reuseExisting: true,
          startupTimeout: 30_000,
          log: '.e2e/logs/website.log',
        },
      },
    },
    {
      name: 'app',
      engine: web(),
      app: {
        url: 'http://127.0.0.1:5173',
        command: {
          executable: 'node',
          args: ['./node_modules/vite/bin/vite.js', '--port', '5173', '--host', '127.0.0.1'],
          reuseExisting: true,
          startupTimeout: 30_000,
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
