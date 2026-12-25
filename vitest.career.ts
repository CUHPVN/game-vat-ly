import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ["tests/*.lab.ts"], exclude: ["tests/playtest.lab.ts"], environment: 'node', silent: false } });
