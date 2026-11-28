import { defineConfig } from 'vite';

export default defineConfig({
  /* relative paths: the built site also works in a sub-folder, as on GitHub Pages (https://user.github.io/repository/) */
  base: './',
  /* unit tests sit next to the sources (src/JS/*.test.js), integration tests in tests/ */
  test: { environment: 'node', include: ['src/**/*.test.js', 'tests/**/*.test.js'] },
});
