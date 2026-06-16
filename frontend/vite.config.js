import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Vite build/dev config + Vitest test config (migrated from Create React App).
export default defineConfig({
  // The codebase (migrated from CRA) puts JSX in .js files; @vitejs/plugin-react
  // processes .js by default, so it handles them.
  plugins: [react()],
  esbuild: { loader: 'jsx', include: /src\/.*\.jsx?$/, exclude: [] },
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
  // Keep the dev server on 3000 so the Playwright E2E baseURL is unchanged.
  server: { port: 3000 },
  preview: { port: 3000 },
  build: { outDir: 'build' },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    css: true,
    // Match CRA's default resetMocks: true (clears mock state + impl each test).
    mockReset: true,
    restoreMocks: true,
    // E2E specs live in /e2e and run under Playwright, not Vitest.
    exclude: ['node_modules/**', 'e2e/**', 'build/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary'],
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'src/**/*.test.{js,jsx}',
        'src/index.js',
        'src/reportWebVitals.js',
        'src/setupTests.js',
        'src/mocks/**',
        'src/data/**',
      ],
      // Enforced ratchet (v8 coverage). Raise as coverage climbs; never lower.
      thresholds: { lines: 85, functions: 69, branches: 70, statements: 85 },
    },
  },
});
