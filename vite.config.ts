/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/zap-flow-visualizer/',
  test: {
    environment: 'jsdom',
  },
});
