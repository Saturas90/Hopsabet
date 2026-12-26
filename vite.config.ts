import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative Pfade: der Build läuft unter jeder Adresse, auch unter /Hopsabet/ auf GitHub Pages.
  base: './',
  build: {
    target: ['es2022', 'safari16', 'chrome108'],
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    testTimeout: 120_000,
  },
});
