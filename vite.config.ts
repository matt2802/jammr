/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // `e2e/` holds Playwright end-to-end specs — run those with `npm run e2e`, not Vitest.
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
