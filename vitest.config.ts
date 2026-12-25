import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    // Vài bài cho máy chơi trọn một chuyến dài, máy bận thì quá 5 giây
    css: true, testTimeout: 30000,
  },
});
