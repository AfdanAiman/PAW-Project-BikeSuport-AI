import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup/test-setup.js'],
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: [
        'utils/**/*.js',
        'middlewares/**/*.js',
        'services/**/*.js',
        'controllers/**/*.js'
      ],
      exclude: ['node_modules/**', 'tests/**']
    }
  }
});