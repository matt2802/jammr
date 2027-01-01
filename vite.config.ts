/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths: the same build is served from /jammr/ and from
  // /jammr/pr-preview/pr-N/, so assets must not be anchored at the domain root.
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // `e2e/` holds Playwright end-to-end specs — run those with `npm run e2e`, not Vitest.
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
