import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

function normalizeBase(raw: string | undefined): string {
  const trimmed = raw?.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

export default defineConfig({
  base: normalizeBase(process.env.BASE_PATH),
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
