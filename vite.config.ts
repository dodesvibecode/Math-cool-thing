import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Math Problem Solver',
        short_name: 'MathSolver',
        description: 'Learn and solve math, step by step, with interactive lessons.',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#fafaf7',
        theme_color: '#2563eb',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg}'], maximumFileSizeToCacheInBytes: 3 * 1024 * 1024 },
    }),
  ],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
