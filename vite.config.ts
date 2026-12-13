import { execFileSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { inkPlugin } from './plugins/vite-plugin-ink';

function buildRevision(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], {
      cwd: import.meta.dirname,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'unknown';
  }
}

const buildInfo = { revision: buildRevision(), date: new Date().toISOString() };

export default defineConfig({
  base: './', // relative asset paths: works under any GitHub Pages sub-path
  define: { __BUILD_INFO__: JSON.stringify(buildInfo) },
  plugins: [
    inkPlugin(),
    react(),
    {
      name: 'lighthouse-build-metadata',
      // Expose the revision in the built HTML before the UI consumes it.
      transformIndexHtml: () => [
        { tag: 'meta', attrs: { name: 'lighthouse-build-revision', content: buildInfo.revision } },
        { tag: 'meta', attrs: { name: 'lighthouse-build-date', content: buildInfo.date } },
      ],
    },
  ],
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // The module cache keys on the entry .ink file only, so edits to INCLUDEd scene files went unnoticed.
    fsModuleCache: false,
  },
});
