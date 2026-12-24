import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/all.lab.ts'], environment: 'node', silent: false } });
