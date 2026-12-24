import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['tests/lab.test.ts'], environment: 'node', silent: false } });
