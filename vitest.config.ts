import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    preserveSymlinks: true,
  },
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    server: {
      deps: {
        inline: [
          '@local-hosting/airlink',
          '@local-hosting/airframe',
          '@local-hosting/composer',
        ],
      },
    },
  },
})