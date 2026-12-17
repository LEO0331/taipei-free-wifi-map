import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: '/taipei-free-wifi-map/',
  publicDir: command === 'build' ? '.release-public' : 'public',
  define: {
    __DATA_MANIFEST__:
      command === 'build' ? readFileSync('.release-public/data-manifest.json', 'utf8') : 'null',
  },
}));
