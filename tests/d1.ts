import type { Db, Env, Stmt } from '../server/src/index';

interface Lite { exec(sql: string): void; prepare(sql: string): { all(...v: unknown[]): unknown[]; run(...v: unknown[]): unknown } }
declare const process: { getBuiltinModule(name: string): { DatabaseSync: new (file: string) => Lite } };
const schema = Object.values(import.meta.glob<string>('../server/migrations/*.sql', { query: '?raw', import: 'default', eager: true })).join('\n');

/** D1 chạy trên SQLite, nên kiểm thử bằng SQLite có sẵn trong Node là đủ gần với máy chủ thật. */
export function fakeEnv(more: Partial<Env> = {}): Env & { lite: Lite } {
  const lite = new (process.getBuiltinModule('node:sqlite').DatabaseSync)(':memory:');
  lite.exec(schema);
  const stmt = (sql: string, args: unknown[] = []): Stmt => ({
    bind: (...v) => stmt(sql, v),
    all: async <T>() => ({ results: lite.prepare(sql).all(...args) as T[] }),
    first: async <T>() => (lite.prepare(sql).all(...args)[0] as T) ?? null,
    run: async () => lite.prepare(sql).run(...args),
  });
  const DB: Db = {
    prepare: (sql) => stmt(sql),
    batch: async <T>(list: Stmt[]) => { const out: { results: T[] }[] = []; for (const s of list) out.push(await s.all<T>()); return out; },
  };
  return { DB, ORIGINS: 'https://cuhpvn.github.io', lite, ...more };
}
